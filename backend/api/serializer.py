from django.contrib.auth.models import User
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from localflavor.gb.forms import GBPostcodeField
from .models import UserProfile
from django.db import transaction
from django.core.exceptions import ValidationError as DjangoValidationError

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    email = serializers.EmailField(required=True)
    postcode = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = User
        fields = ["username", "email", "password", "postcode"]

    def validate_email(self, input_email):
        if User.objects.filter(email=input_email).exists():
            raise serializers.ValidationError("Email already in use!")
        return input_email

    # use validation rules in project/settings.py
    def validate_password(self, input_password):
        validate_password(input_password)
        return input_password

    # use localflavor package to validate UK format
    # this package also normalises the postcode to uppercase and correct spacing
    def validate_postcode(self, value):
        if not value:
            return ""
        postcode_field = GBPostcodeField()
        try:
            return postcode_field.clean(value)
        except DjangoValidationError as error:
            raise serializers.ValidationError(error.messages)

    # use decorator to ensure if creating profile fails, user creation is rolled back too
    @transaction.atomic
    def create(self, validated_data):
        # remove postcode so it isn't added to User
        postcode = validated_data.pop("postcode", "")
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"]
        )
        # link postcode in UserProfile to User
        UserProfile.objects.create(
            user=user,
            postcode=postcode
        )

        return user
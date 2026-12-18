import requests
from django.test import TestCase
from datetime import datetime, timezone
from unittest.mock import patch, Mock
from rest_framework.test import APITestCase
from django.contrib.auth.models import User
from .models import UserProfile
from rest_framework import status
from .services import get_time_range, fetch_carbon_intensity, fetch_electricity_prices

# tests for user registration
class RegisterTests(APITestCase):
    # successful registration
    def test_user_can_register(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test@example.com",
                "password": "TeamApollo1234", 
                "postcode": "EC2A 4AP"
            }
        )

        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            User.objects.filter(username="testuser").exists()
        )

    # successful registration with no postcode
    def test_user_can_register_with_no_postcode(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test@example.com",
                "password": "TeamApollo1234"
            }
        )

        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            User.objects.filter(username="testuser").exists()
        )

    # successful registration with empty postcode
    def test_user_can_register_with_empty_postcode(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test@example.com",
                "password": "TeamApollo1234",
                "postcode": ""
            }
        )

        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            User.objects.filter(username="testuser").exists()
        )

    # unsuccessful registration with invalid postcode
    def test_user_not_created_invalid_postcode(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test@example.com",
                "password": "TeamApollo1234",
                "postcode": "NotAPostcode"
            }
        )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuser").exists()
        )

    # successful registration with lowercode and incorrect spacing postcode
    def test_user_can_register_with_unformatted_postcode(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test@example.com",
                "password": "TeamApollo1234",
                "postcode": "ec2a4ap"
            }
        )

        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            User.objects.filter(username="testuser").exists()
        )

        user = User.objects.get(username="testuser")
        profile = UserProfile.objects.get(user=user)

        self.assertEqual(profile.postcode, "EC2A 4AP")

    # password is hashed and correct, not returned
    def test_password_hashed_and_correct(self):
            response = self.client.post(
                "/api/register/",
                {
                    "username": "testuser",
                    "email": "test@example.com",
                    "password": "TeamApollo1234", 
                    "postcode": "EC2A 4AP"
                }
            )
    
            user = User.objects.get(username="testuser")

            self.assertNotEqual(user.password, "TeamApollo1234")

            self.assertTrue(user.check_password("TeamApollo1234"))

            self.assertNotIn("password", response.data)

    # missing username
    def test_user_not_created_missing_username(self):
        response = self.client.post(
            "/api/register/",
                {
                    "email": "test@example.com",
                    "password": "TeamApollo1234",
                    "postcode": "EC2A 4AP"
                }
            )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuser").exists()
        )

    # missing email
    def test_user_not_created_missing_email(self):
        response = self.client.post(
            "/api/register/",
                {
                    "username": "testuser",
                    "password": "TeamApollo1234",
                    "postcode": "EC2A 4AP"
                }
            )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuser").exists()
        )

    # missing password
    def test_user_not_created_missing_password(self):
        response = self.client.post(
            "/api/register/",
                {
                    "username": "testuser",
                    "email": "test@example.com",
                    "postcode": "EC2A 4AP"
                }
            )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuser").exists()
        )

    # empty info
    def test_user_not_created_empty_fields(self):
        response = self.client.post(
            "/api/register/",
                {}
            )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuser").exists()
        )

    # invalid email
    def test_user_not_created_invalid_email(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "notanemail",
                "password": "TeamApollo1234",
                "postcode": "EC2A 4AP"
            }
        )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuser").exists()
        )

    # invalid password
    def test_user_not_created_invalid_password(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test@example.com",
                "password": "pass",
                "postcode": "EC2A 4AP"
            }
        )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuser").exists()
        )

    # duplicate email
    def test_user_not_created_duplicate_email(self):
        # set up one user
        self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test@example.com",
                "password": "TeamApollo1234",
                "postcode": "EC2A 4AP"
            }
        )

        self.assertTrue(
            User.objects.filter(username="testuser").exists()
        )

        # new user with same email
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuserwithsameemail",
                "email": "test@example.com",
                "password": "TeamApollo1234",
                "postcode": "EC2A 4AP"
            }
        )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuserwithsameemail").exists()
        )

    # duplicate username
    def test_user_not_created_duplicate_username(self):
        # set up one user
        self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test@example.com",
                "password": "TeamApollo1234",
                "postcode": "EC2A 4AP"
            }
        )

        self.assertTrue(
            User.objects.filter(username="testuser").exists()
        )

        # new user with same email
        response = self.client.post(
            "/api/register/",
            {
                "username": "testuser",
                "email": "test2@example.com",
                "password": "TeamApollo1234",
                "postcode": "EC2A 4AP"
            }
        )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(username="testuserwithsameemail").exists()
        )   
    

# log in tests
class LoginTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="TeamApollo1234"
        )
        self.profile = UserProfile.objects.create(
            user=self.user,
            postcode="EC2A 4AP"
        )

    # successful login
    def test_user_can_login_with_correct_details(self):
        response = self.client.post(
            "/api/token/", {
                "username": "testuser",
                "password": "TeamApollo1234"
            })

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    # incorrect password
    def test_user_cannot_login_with_incorrect_password(self):
        response = self.client.post(
            "/api/token/", {
                "username": "testuser",
                "password": "WrongPassword1234"
            })

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    # incorrect email
    def test_user_cannot_login_with_unknown_email(self):
        response = self.client.post(
            "/api/token/", {
                "username": "wrongtestuser",
                "password": "TeamApollo1234"
            })

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    # missing password
    def test_user_cannot_login_with_missing_password(self):
        response = self.client.post(
            "/api/token/", {
                "username": "testuser",
            })

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # missing email
    def test_user_cannot_login_with_missing_email(self):
        response = self.client.post(
            "/api/token/", {
                "password": "TeamApollo1234"
            })

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


"""
DASHBOARD TESTS BELOW
"""

class GetTimeRangeTests(TestCase):
    def test_get_time_range_returns_12_hours_before_and_after(self):

        fixed_now = datetime(2026, 12, 15, 12, 0, tzinfo=timezone.utc)

        with patch("api.services.datetime") as mock_datetime:
            mock_datetime.now.return_value = fixed_now

            start, end = get_time_range()

        self.assertEqual(start, "2026-12-15T00:00Z")
        self.assertEqual(end, "2026-12-16T00:00Z")

    def test_get_time_range_returns_two_strings(self):
        result = get_time_range()

        self.assertIsInstance(result, tuple)
        self.assertEqual(len(result), 2)
        self.assertIsInstance(result[0], str)
        self.assertIsInstance(result[1], str)

class FetchCarbonIntensityTests(TestCase):
    @patch("api.services.requests.get")
    @patch("api.services.get_time_range")
    def test_fetch_carbon_intensity_returns_json(self, mock_time_range, mock_get):

        # Arrange
        mock_time_range.return_value = (
            "2026-12-15T00:00Z",
            "2026-12-16T00:00Z"
        )

        expected_data = {
            "data": [
                {
                    "intensity": {
                        "forecast": 120,
                        "index": "moderate"
                    }
                }
            ]
        }

        mock_response = Mock()
        mock_response.json.return_value = expected_data
        mock_get.return_value = mock_response

        # Act
        result = fetch_carbon_intensity()

        # Assert
        self.assertEqual(result, expected_data)

        mock_time_range.assert_called_once()

        mock_get.assert_called_once_with(
            "https://api.carbonintensity.org.uk/intensity/2026-12-15T00:00Z/2026-12-16T00:00Z",
            timeout=10
        )

        mock_response.raise_for_status.assert_called_once()
        mock_response.json.assert_called_once()

class FetchElectricityPricesTests(TestCase):
    @patch("api.services.requests.get")
    @patch("api.services.get_time_range")
    def test_fetch_electricity_prices_returns_sorted_and_formatted_data(
        self, mock_time_range, mock_get
    ):
        # Arrange
        mock_time_range.return_value = (
            "2026-12-15T00:00Z",
            "2026-12-16T00:00Z",
        )

        # Octopus returns slots newest-first with extra fields
        mock_octopus_json = {
            "results": [
                {
                    "valid_from": "2026-12-15T10:30:00Z",
                    "valid_to": "2026-12-15T11:00:00Z",
                    "value_exc_vat": 21.78,
                    "value_inc_vat": 22.869,
                },
                {
                    "valid_from": "2026-12-15T10:00:00Z",
                    "valid_to": "2026-12-15T10:30:00Z",
                    "value_exc_vat": 14.48,
                    "value_inc_vat": 15.204,
                },
            ]
        }

        mock_response = Mock()
        mock_response.json.return_value = mock_octopus_json
        mock_get.return_value = mock_response

        # Act
        result = fetch_electricity_prices()

        # Assert
        self.assertEqual(result["tariff"], "Agile Octopus (London - Region C)")
        self.assertEqual(
            result["prices"],
            [
                {
                    "valid_from": "2026-12-15T10:00:00Z",
                    "valid_to": "2026-12-15T10:30:00Z",
                    "price_inc_vat": 15.2,
                },
                {
                    "valid_from": "2026-12-15T10:30:00Z",
                    "valid_to": "2026-12-15T11:00:00Z",
                    "price_inc_vat": 22.87,
                },
            ],
        )

        mock_time_range.assert_called_once()
        mock_get.assert_called_once_with(
            "https://api.octopus.energy/v1/products/AGILE-24-10-01/"
            "electricity-tariffs/E-1R-AGILE-24-10-01-C/standard-unit-rates/",
            params={
                "period_from": "2026-12-15T00:00Z",
                "period_to": "2026-12-16T00:00Z",
            },
            timeout=10,
        )
        mock_response.raise_for_status.assert_called_once()

    @patch("api.services.requests.get")
    @patch("api.services.get_time_range")
    def test_fetch_electricity_prices_handles_empty_results(
        self, mock_time_range, mock_get
    ):
        mock_time_range.return_value = (
            "2026-12-15T00:00Z",
            "2026-12-16T00:00Z",
        )

        mock_response = Mock()
        mock_response.json.return_value = {"results": []}
        mock_get.return_value = mock_response

        result = fetch_electricity_prices()

        self.assertEqual(result["prices"], [])


class ElectricityPricesViewTests(APITestCase):
    @patch("api.views.fetch_electricity_prices")
    def test_get_electricity_prices_returns_200(self, mock_fetch):
        mock_data = {
            "tariff": "Agile Octopus (London - Region C)",
            "prices": [
                {
                    "valid_from": "2026-12-15T10:00:00Z",
                    "valid_to": "2026-12-15T10:30:00Z",
                    "price_inc_vat": 15.2,
                }
            ],
        }
        mock_fetch.return_value = mock_data

        response = self.client.get("/api/electricityprices/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, mock_data)
        mock_fetch.assert_called_once()

    @patch("api.views.fetch_electricity_prices")
    def test_get_electricity_prices_returns_504_on_timeout(self, mock_fetch):
        mock_fetch.side_effect = requests.exceptions.Timeout

        response = self.client.get("/api/electricityprices/")

        self.assertEqual(response.status_code, 504)
        self.assertIn("error", response.data)

    @patch("api.views.fetch_electricity_prices")
    def test_get_electricity_prices_returns_502_on_request_error(self, mock_fetch):
        mock_fetch.side_effect = requests.exceptions.RequestException

        response = self.client.get("/api/electricityprices/")

        self.assertEqual(response.status_code, 502)
        self.assertIn("error", response.data)

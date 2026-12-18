import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/userServices";

export function SignUpPage() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [postcode, setPostcode] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    
    const navigate = useNavigate();

    // helper function to check if postcode is valid
    const isValidPostcode = (postcode) => {
        const postcodeRegex = /^([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})$/i;
        return postcodeRegex.test(postcode.trim())
    };

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");

        if (!username.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
            setError("Username, email and password are all required!");
            return;
        }

        const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
            if (!pattern.test(email)) {
            setError("Invalid email format!");
            return;
        }

        if (postcode.trim() && !isValidPostcode(postcode)) {
            setError("Please enter a valid UK postcode!");
            return;
        }

        if (password.trim()) {
            if (password !== confirmPassword) {
                setError("Passwords do not match!");
                return;
            }
            if (password.length < 8 && !/[A-Z]/.test(password)) {
                setError("Password must be at least 8 characters long and contain at least 1 capital letter!");
                return;
            }
            if (password.length < 8) {
                setError("Password must be at least 8 characters long!");
                return;
            }
            if (!/[A-Z]/.test(password)) {
                setError("Password must contain at least 1 capital letter!");
                return;
            }
        }
        try {
            const { response, data } = await registerUser(
                username,
                email,
                password,
                postcode
            );

            if (response.ok) {
                navigate("/login");
            } else {
                setError(
                    data.email?.[0] ||
                    data.username?.[0] ||
                    data.password?.[0] ||
                    data.postcode?.[0] ||
                    "Something went wrong, please try again."
                );
            }
        } catch (err) {
            console.log(err);
            setError("Unable to connect to the server, please try again.");
        }
    }

    return (
        <>
            <div className="form-container">
                <div className="form-card">
                    <h2>Sign Up for WattWise</h2>
                    {error && <p className="error-message">{error}</p>}
                    <form className="form" onSubmit={handleSubmit}>
                        <p className="required-fields">
                            <span className="required">*</span> Required fields
                        </p>
                        <label htmlFor="username">Username <span className="required">*</span></label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <label htmlFor="email">Email <span className="required">*</span></label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <label htmlFor="postcode">Postcode</label>
                        <input
                            id="postcode"
                            type="text"
                            value={postcode}
                            onChange={(e) => setPostcode(e.target.value)}
                        />
                        <div className="password-row">
                            <label htmlFor="password">Password <span className="required">*</span></label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <label htmlFor="confirm-password">Retype password <span className="required">*</span></label>
                            <input
                                id="confirm-password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>
                        <input role="submit-button" id="submit" type="submit" value="Sign Up"/>
                        <Link to="/login">Already have an account?</Link>
                    </form>
                </div>
            </div>
        </>
    )
}
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { SignUpPage } from "../../pages/SignUpPage";
import { registerUser } from "../../services/userServices";


const mockedNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate
}));

jest.mock("../../config", () => ({
    BACKEND_URL: "http://127.0.0.1:8000"
}));

jest.mock("../../services/userServices", () => ({
    registerUser: jest.fn()
}));

async function completeSignUpForm(
    username = "testuser",
    email = "test@example.com",
    postcode = "EC2A 4AP",
    password = "TeamApollo1234",
    confirmPassword = "TeamApollo1234"
) {

    const usernameInputEl = screen.getByLabelText("Username *");
    const emailInputEl = screen.getByLabelText("Email *");
    const postcodeInputEL = screen.getByLabelText("Postcode")
    const passwordInputEl = screen.getByLabelText("Password *");
    const confirmPasswordInputEl = screen.getByLabelText("Retype password *");
    const submitButtonEl = screen.getByRole("submit-button")

    if (username) await userEvent.type(usernameInputEl, username);
    if (email) await userEvent.type(emailInputEl, email);
    if (postcode) await userEvent.type(postcodeInputEL, postcode); 
    if (password) await userEvent.type(passwordInputEl, password);
    if (confirmPassword) await userEvent.type(confirmPasswordInputEl, confirmPassword);

    await userEvent.click(submitButtonEl);
}

// global.fetch = vi.fn(); to mock fetch in tests

describe("Sign Up Page", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("Allows a user to sign up with all correct details", async () => {
        registerUser.mockResolvedValue({
            response: { ok: true },
            data: { message: "Account created successfully!" }
        });

        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);

        await completeSignUpForm();

        expect(registerUser).toHaveBeenCalledTimes(1);
        
        expect(registerUser).toHaveBeenCalledWith(
            "testuser",
            "test@example.com",
            "TeamApollo1234",
            "EC2A 4AP"
        );
    });

    test("Navigates to /login on successful signup", async () => {
        registerUser.mockResolvedValue({
            response: { ok: true },
            data: { message: "Account created successfully!" }
        });

        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);

        await completeSignUpForm();

        expect(registerUser).toHaveBeenCalledTimes(1);

        await waitFor(() => {
            expect(mockedNavigate).toHaveBeenCalledWith("/login");
        });
    });

    test("Does not redirect on unsuccessful signup", async () => {
        registerUser.mockRejectedValue(new Error("Error signing up"));

        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);

        await completeSignUpForm();

        expect(registerUser).toHaveBeenCalledTimes(1);

        await waitFor(() => {
            expect(mockedNavigate).not.toHaveBeenCalled();
        });
    });

    test("Displays an error when the password is less than 8 characters long", async () => {
        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);
    
        await completeSignUpForm("testuser", "test@example.com", "EC2A 4AP", "Pass", "Pass");

        expect(await screen.findByText("Password must be at least 8 characters long!")).toBeInTheDocument();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test("Displays an error when the password is missing a capital letter", async () => {
        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);
    
        await completeSignUpForm("testuser", "test@example.com", "EC2A 4AP", "password", "password");

        expect(await screen.findByText("Password must contain at least 1 capital letter!")).toBeInTheDocument();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test("Displays an error when the password is missing a capital letter and less than 8 chars", async () => {
        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);
    
        await completeSignUpForm("testuser", "test@example.com", "EC2A 4AP", "passwor", "passwor");

        expect(await screen.findByText("Password must be at least 8 characters long and contain at least 1 capital letter!")).toBeInTheDocument();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test("Displays an error when passwords don't match", async () => {
        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);
    
        await completeSignUpForm("testuser", "test@example.com", "EC2A 4AP", "TeamApollo1234", "TeamApollo123");

        expect(await screen.findByText("Passwords do not match!")).toBeInTheDocument();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test("Displays an error when the form is submitted with empty inputs", async () => {
        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);
    
        await completeSignUpForm("", "", "", "", "");

        expect(await screen.findByText("Username, email and password are all required!")).toBeInTheDocument();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test("Displays an error when the email is already registered", async () => {
        registerUser.mockResolvedValue({
            response: { ok: false },
            data: {
                email: ["A user with this email already exists."]
            }
        });
        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);
    
        await completeSignUpForm();

        expect(await screen.findByText("A user with this email already exists.")).toBeInTheDocument();
        expect(registerUser).toHaveBeenCalledTimes(1);
        expect(mockedNavigate).not.toHaveBeenCalled();
    });

    test("Displays an error when the postcode is invalid", async () => {
        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);
    
        await completeSignUpForm("testuser", "test@example.com", "InvalidPostcode", "TeamApollo1234", "TeamApollo1234");

        expect(await screen.findByText("Please enter a valid UK postcode!")).toBeInTheDocument();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test("Allows a user to sign up with a postcode lacking caps and space, will be corrected in backend", async () => {
        registerUser.mockResolvedValue({
            response: { ok: true },
            data: { message: "Account created successfully!" }
        });

        render(<MemoryRouter>
            <SignUpPage/>
        </MemoryRouter>);

        await completeSignUpForm("testuser", "test@example.com", "ec2a4ap", "TeamApollo1234", "TeamApollo1234");

        expect(registerUser).toHaveBeenCalledTimes(1);
        
        expect(registerUser).toHaveBeenCalledWith(
            "testuser",
            "test@example.com",
            "TeamApollo1234",
            "ec2a4ap"
        );
    });
})
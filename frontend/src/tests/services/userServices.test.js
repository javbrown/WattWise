import { registerUser, userLogin } from "../../services/userServices";


describe("registerUser", () => {
    // successful registration with postcode
    test("returns message when request is successful", async () => {

        const mockData = {
                message: "Account created successfully!"
            };

        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockData)
            })
        );

        const result = await registerUser("testuser", "test@example.com", "TeamApollo1234", "EC2A 4AP");

        expect(fetch).toHaveBeenCalledWith(
            "http://127.0.0.1:8000/api/register/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: "testuser",
                    email: "test@example.com",
                    password: "TeamApollo1234",
                    postcode: "EC2A 4AP"
                })
            }
        );

        expect(result.data).toEqual(mockData);
        expect(result.response.ok).toBe(true);
    });

    // successful registration without postcode
    test("returns message when request is successful, no postcode", async () => {

        const mockData = {
                message: "Account created successfully!"
            };

        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockData)
            })
        );

        const result = await registerUser("testuser", "test@example.com", "TeamApollo1234");

        expect(fetch).toHaveBeenCalledWith(
            "http://127.0.0.1:8000/api/register/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: "testuser",
                    email: "test@example.com",
                    password: "TeamApollo1234", 
                    postcode: ""
                })
            }
        );

        expect(result.data).toEqual(mockData);
        expect(result.response.ok).toBe(true);
    });

    // unsuccessful registration
    test("returns error when request is unsuccessful", async () => {

        const mockData = {
                username: ["A user with that username already exists."]
            };

        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: false,
                status: 400,
                json: () => Promise.resolve(mockData)
            })
        );

        const result = await registerUser("testuser", "test@example.com", "TeamApollo1234", "EC2A 4AP");

        expect(fetch).toHaveBeenCalledWith(
            "http://127.0.0.1:8000/api/register/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: "testuser",
                    email: "test@example.com",
                    password: "TeamApollo1234",
                    postcode: "EC2A 4AP"
                })
            }
        );

        expect(result.data).toEqual(mockData);
        expect(result.response.ok).toBe(false);
        expect(result.response.status).toBe(400);
    });
});

describe("userLogin", () => {
    // successful login
    test("returns message when request is successful", async () => {

        const mockData = {
                access: "fake-access-token",
                refresh: "fake-refresh-token"
            };

        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockData)
            })
        );

        const result = await userLogin("testuser", "TeamApollo1234");

        expect(fetch).toHaveBeenCalledWith(
            "http://127.0.0.1:8000/api/token/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: "testuser",
                    password: "TeamApollo1234"
                })
            }
        );

        expect(result.data).toEqual(mockData);
        expect(result.response.ok).toBe(true);
    });

    // unsuccessful login
    test("returns error when request is unsuccessful", async () => {

        const mockData = {
                detail: ["No active account found with the given credentials"]
            };

        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: false,
                status: 400,
                json: () => Promise.resolve(mockData)
            })
        );

        const result = await userLogin("testuser", "WrongPassword1234");

        expect(fetch).toHaveBeenCalledWith(
            "http://127.0.0.1:8000/api/token/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: "testuser",
                    password: "WrongPassword1234"
                })
            }
        );

        expect(result.data).toEqual(mockData);
        expect(result.response.ok).toBe(false);
        expect(result.response.status).toBe(400);
    });
});

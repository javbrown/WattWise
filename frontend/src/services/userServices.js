import { BACKEND_URL } from "../config";

export async function registerUser(username, email, password, postcode = "") {
    const response = await fetch(`${BACKEND_URL}/api/register/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            email: email,
            password: password, 
            postcode: postcode
        })
    });
    
    const data = await response.json();

    return { response, data };
}

export async function userLogin(username, password) {
    const response = await fetch(`${BACKEND_URL}/api/token/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    });
    
    const data = await response.json();

    return { response, data };
}

// note: include this in subsequent request headers that need user to be logged in
// "Authorization": `Bearer ${token}`
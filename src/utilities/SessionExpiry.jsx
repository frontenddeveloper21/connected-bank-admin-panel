export const AxiosError = (navigate, error) => {
    if (error?.response?.data) {
        const { status_code, err } = error.response.data;

        if (Number(status_code) === 403 && err === "Invalid token and Token Expired" || "Check User ID and Token" ) {
            console.log("Token expired. Redirecting to login...");
            navigate("/auth/sign-in");  
        } 
    }
    else {
        console.log("Unexpected error:", error);
        navigate("/auth/sign-in");
    }
};

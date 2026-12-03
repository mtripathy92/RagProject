export const msalConfig = {
    auth: {
        clientId: "ca29d6ec-81d2-41ac-9692-18e1f82a9b21",

        authority: "https://login.microsoftonline.com/80aa58d7-3291-49b9-87e7-64eed3d37d59",

        redirectUri: "http://localhost:5173/redirect.html",
    },

    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false
    },
};
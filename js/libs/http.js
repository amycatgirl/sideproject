const HEADERS = (token, hasBody) => {
    return {
        ...(token && { "X-Session-Token": token }),
        ...(hasBody && { "Content-Type": "application/json" }),
        Accept: "application/json",

        "User-Agent": "github:amycatgirl/sideproject",
    };
};

async function GET(url, token) {
    const response = await fetch(url, {
        method: "GET",
        headers: HEADERS(token),
    });

    if (!response.ok) throw response.status + response.statusText;

    return response;
}

async function POST(url, body, token) {
    const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify(body),
        headers: HEADERS(token, true),
    });

    if (!response.ok)
        throw (
            response.status + response.statusText + `\n${await response.json()}`
        );

    return response;
}

export const HTTP = {
    GET,
    POST,
};

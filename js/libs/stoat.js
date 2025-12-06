import { state } from "../client.js";
import { HTTP } from "./http.js";
const SUBSCRIBETIMEOUT = 60 * 10 * 1000;

/**
 * Obtain API endpoints for websocket, proxy and images
 * @param {string} host - API host
 */
export async function getInstance(host) {
    const res = await HTTP.GET(host);

    return await res.json();
}

function internal_optionBuilder(host, options) {
    let url = host;
    for (const idx in options) {
        if (idx == 0) {
            url += `/?ready=${options[idx]}`;
            continue;
        }
        url += `&ready=${options[idx]}`;
    }

    return url;
}

/**
 * Connects to the stoat websocket and returns a function to send messages via said socket
 * @param {string} host
 * @param {string[]} options
 * @returns {{ socket: WebSocket, sendMessage: (a: object) => void}}
 */
export function connectSocket(host, options) {
    const socket = new WebSocket(internal_optionBuilder(host, options));

    return {
        socket,
        send: (message) => {
            socket.send(JSON.stringify(message));
        },
    };
}

/**
 * subscribe to a server (does some validation first)
 * @param {string[]} subscriptions
 * @param {string} server
 * @param {(a: any) => void} socketSender - used to send messages to the socket
 * @returns {string[]}
 */
export async function subscribeToServer(subscriptions, server, socketSender) {
    if (subscriptions === 5) {
        clearInterval(subscriptions.pop());
    }

    socketSender({
        type: "Subscribe",
        server,
    });

    const timeout = setInterval(() => {
        socketSender({
            type: "Subscribe",
            server,
        });
    }, SUBSCRIBETIMEOUT);

    return subscriptions.concat([timeout]);
}

/**
 * send a message with just it's content with validation
 * @param {string} content - content of the message
 * @param {string} channel - channel id
 * @param {string} token - authentication token
 * @returns {Response}
 */
export async function sendMessageSimple(content, channel, token) {
    if (content.length > 2000) throw new Error("too long");
    return await HTTP.POST(
        `${state.instance.api}/channels/${channel}/messages`,
        {
            content,
        },
        token,
    );
}

export async function getChannelMessages(id) {
    return await HTTP.GET(
        `${state.instance.api}/channels/${id}/messages?include_users=true`,
        state.token,
    ).then(async (r) => await r.json());
}

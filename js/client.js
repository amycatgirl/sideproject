import { connectSocket, getChannelMessages } from "./libs/stoat.js";
import { decodeTime } from "./libs/ulid.js";

const SERVER_SIDEBAR = document.getElementById("server-list");
const MESSAGE_LIST = document.getElementById("messages");

const DT_FORMATTER = new Intl.DateTimeFormat([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
});

class InternalState {
    constructor() {
        this.instance = {
            api: "https://api.stoat.chat",
            app: "https://stoat.chat",
            ws: "wss://events.stoat.chat",
            cdn: "https://cdn.stoatusercontent.com",
        };

        this.token = null;
        this.ready = false;
        this.channels = {};
        this.servers = {};
    }

    set socket(ws) {
        if (this.socket) {
            this.socket.close();

            // TODO: unauth
            this.socket = null;
        }

        if (!this.token) throw "No token???";

        ws.socket.addEventListener("open", () =>
            ws.send({ type: "Authenticate", token: this.token }),
        );
        ws.socket.addEventListener("message", (event) => {
            const msg = JSON.parse(event.data);
            this.#processEvent(msg);
        });
    }

    registerSocket() {
        const ws = connectSocket(this.instance.ws, ["channels", "servers"]);
        this.socket = ws;
    }

    #processEvent(msg) {
        console.debug("[S->C]", msg);
        switch (msg.type) {
            case "Ready":
                if (msg.channels) {
                    for (const channel of msg.channels) {
                        state.channels[channel._id] = channel;
                    }
                }

                if (msg.servers) {
                    for (const server of msg.servers) {
                        state.servers[server._id] = server;
                    }
                }
                this.ready = true;
                switchScreens("app");
                break;
            default:
                console.warn("[WS] Unhandled event:", msg.type);
                break;
        }
    }
}

export const state = new InternalState();

export function switchScreens(where) {
    switch (where) {
        case "app":
            return switchToApp();
        case "login":
            return switchToLogin();
        default:
            throw new Error("Invalid screen");
    }
}

function renderSidebar() {
    SERVER_SIDEBAR.innerHTML = "";
    for (const server of Object.values(state.servers)) {
        console.log(server);
        const category = document.createElement("details");
        category.className = "server";
        category.innerHTML = `<summary><span>${server.icon ? `<img src=${state.instance.cdn}/icons/${server.icon._id} />` : ""}${server.name}</span></summary>\n<ul></ul>`;

        for (const id of server.channels) {
            const channel = state.channels[id];
            if (!channel) continue;

            console.log(channel);
            if (channel.channel_type !== "TextChannel") continue;
            const item = document.createElement("li");
            item.innerHTML = `${channel.icon ? `<img src="${state.instance.cdn}/icons/${channel.icon._id}"/> ` : ""}${channel.name}`;
            item.onclick = () => loadChannel(channel._id);

            category.querySelector("ul").prepend(item);
        }

        SERVER_SIDEBAR.append(category);
    }
}

function createMessageComp(message, users) {
    // <div class="message">
    //      <div class="left">
    //          <span class="timestamp">10:29:32</span>
    //          <span class="username">extremelylongusernamethatspans32</span>
    //      </div>
    //      <div class="right">
    //          <p>This is a message that should wrap around the container that I made, surely that will happen</p>
    //      </div>
    //  </div>
    const timestamp = DT_FORMATTER.format(new Date(decodeTime(message._id)));
    const username = () =>
        users.find((u) => u._id === message.author)?.username;
    const content = () =>
        message.content
            .split("\n\n")
            .map((paragraph) => `<p>${paragraph}</p>`)
            .join("");

    const message_div = document.createElement("div");
    message_div.className = "message";
    message_div.innerHTML = `<div class="left"><span class="timestamp">${timestamp}</span><span class="username">${username()}</span></div><div class="right">${content()}</div>`;
    console.log(timestamp, username(), content(), message_div);

    return message_div;
}

async function loadChannel(channel) {
    MESSAGE_LIST.innerHTML = "";
    const { messages, users } = await getChannelMessages(channel);

    for (const message of messages) {
        const component = createMessageComp(message, users);
        MESSAGE_LIST.prepend(component);
    }
}

function switchToApp() {
    document.getElementById("login").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");

    renderSidebar();
}

function switchToLogin() {
    document.getElementById("app").classList.add("hidden");
    document.getElementById("login").classList.remove("hidden");
}

function registerDebug() {
    document.getElementById("debug-overlay").classList.remove("hidden");
    document.getElementById("dbg-switch-app").onclick = () => {
        switchScreens("app");
    };
    document.getElementById("dbg-switch-login").onclick = () =>
        switchScreens("login");
}

if (localStorage.getItem("debug-overlay") == "enabled") {
    registerDebug();
}

window.client = {
    enableDebug: () => {
        localStorage.setItem("debug-overlay", "enabled");
        registerDebug();
    },
    disableDebug: () => {
        localStorage.setItem("debug-overlay", "disabled");
        window.location.reload();
    },
    getState: () => state,
    decodeTime,
};

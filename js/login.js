import { getInstance, connectSocket } from "./libs/stoat.js";
import { state } from "./client.js";

/**
 * Change values that display instance specific information and return the instance's information
 * @param {string} host - API URL
 */
async function handleSwitchInstance(host) {
    const instance_info = await getInstance(host).then((information) => {
        return {
            api: host,
            app: information.app,
            ws: information.ws,
            ...(information.features.autumn.enabled && {
                cdn: information.features.autumn.url,
            }),
        };
    });

    state.instance = instance_info;

    document.getElementById("create-account-external").href =
        `${instance_info.app}/login/create`;

    return instance_info;
}

function logIntoAccountWithToken(token) {
    state.token = token;
    state.registerSocket();
}

function register() {
    document.getElementById("test").addEventListener("submit", (ev) => {
        ev.preventDefault();
        handleSwitchInstance(document.getElementById("api").value);
    });

    document.getElementById("with-token").addEventListener("submit", (ev) => {
        ev.preventDefault();

        logIntoAccountWithToken(document.getElementById("token").value);
    });
}

register();

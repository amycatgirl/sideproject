/**
 * Pipe the value of the previous function to the next
 * @param  {...Function} funcs
 */
export const pipe =
    (...funcs) =>
    (value) => {
        return funcs.reduce((currentValue, currentFunction) => {
            return currentFunction(currentValue);
        }, value);
    };

/**
 * Applies Function piping to an array of async Functions.
 * @param  {Promise<Function>[]} fns
 * @returns {Function}
 */
export const pipeAsync =
    (...fns) =>
    (/** @type {any} */ input) =>
        fns.reduce(
            (
                /** @type {Promise<Function>} */ chain,
                /** @type {Function | Promise<Function> | any} */ func,
            ) => chain.then(func),
            Promise.resolve(input),
        );

import config from "../../sharedConfig/eslint.config.style.ts";

export default [ ...config, { ignores: [ ".vitepress/cache/" ] }];

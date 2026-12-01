import config from "../../sharedConfig/eslint.config.ts";

export default [ ...config, { ignores: [ ".vitepress/cache/" ] }];

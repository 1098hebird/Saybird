import { Events, Client, Collection } from 'discord.js';
interface Command {
    data: {
        name: string;
        toJSON(): any;
    };
    execute: (interaction: any) => Promise<void>;
}
interface ExtendedClient extends Client {
    commands: Collection<string, Command>;
}
declare function execute(client: ExtendedClient): Promise<void>;
declare const _default: {
    name: Events;
    once: boolean;
    execute: typeof execute;
};
export default _default;
//# sourceMappingURL=ready.d.ts.map
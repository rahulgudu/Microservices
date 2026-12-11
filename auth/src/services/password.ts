import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryprAsync = promisify(scrypt);
export class Password {
    static async toHash(password: string) {
        const salt = await randomBytes(8).toString("hex");

        const buf = (await scryprAsync(password, salt, 64) as Buffer);


        return `${buf.toString("hex")}.${salt}`;
    }

    static async compare(storedPassword: string, suppliedPassword: string) {
        const [hanshedPassword, salt] = storedPassword.split(".");

        const buf = (await scryprAsync(suppliedPassword, salt!, 64)) as Buffer

        return buf.toString("hex") === hanshedPassword;
    }
}
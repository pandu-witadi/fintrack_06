import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

/** Hashes a plain password using bcrypt with 10 salt rounds for secure storage. */
export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
}

/** Compares a plain password against a bcrypt hash to verify credentials. Returns true if they match. */
export async function comparePassword(
    plain: string,
    hash: string,
): Promise<boolean> {
    return bcrypt.compare(plain, hash);
}
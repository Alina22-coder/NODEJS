import { ITokenModel } from "../interfaces/token.interface";
import { Token } from "../models/token.model";
import { IToken } from "../interfaces/token.interface";

class TokenRepository {
    public async create(dto: ITokenModel): Promise<IToken> {
        return Token.create(dto) as unknown as Promise<IToken>;
    }

    public async findByParams(params: Partial<IToken>): Promise<IToken | null> {
        return Token.findOne(
            params,
        ).lean() as unknown as Promise<IToken | null>;
    }

    public async deleteBeforeDate(date: Date): Promise<number> {
        const result = await Token.deleteMany({ createdAt: { $lt: date } });
        return result.deletedCount;
    }
}

export const tokenRepository = new TokenRepository();

import { ITokenModel } from '../interfaces/token.interface';
import { Token } from '../models/token.model';
import { IToken } from '../interfaces/token.interface';

class TokenRepository {
    public async create(dto: ITokenModel): Promise<IToken> {
        return Token.create(dto) as unknown as Promise<IToken>;
    }

    public async findByParams(params: Partial<IToken>): Promise<IToken | null> {
        return Token.findOne(params).lean() as unknown as Promise<IToken | null>;
    }
}

export const tokenRepository = new TokenRepository();
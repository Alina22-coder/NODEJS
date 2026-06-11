import type {
    IUser,
    IUserCreateDTO,
    IUserQuery,
} from "../interfaces/user.interface";
import { User } from "../models/user.model";
import { QueryFilter } from "mongoose";

class UserRepository {
    public getAll(query: IUserQuery): Promise<any> {
        const filterObject: QueryFilter<IUser> = { isDeleted: false };

        if (query.search) {
            filterObject.$or = [
                { name: { $regex: query.search, $options: "i" } },
                { surname: { $regex: query.search, $options: "i" } },
            ];
        }

        const orderObject: Record<string, 1 | -1> = query.order
            ? { [query.order.startsWith("-") ? query.order.slice(1) : query.order]: query.order.startsWith("-") ? -1 : 1 }
            : { createdAt: -1 };

        return User.aggregate([
            {
                $match: filterObject,
            },
            {
                $sort: orderObject,
            },
            {
                $group: {
                    _id: null,
                    totalItems: { $sum: 1 },
                    data: { $push: "$$ROOT" },
                },
            },
            {
                $project: { _id: 0 },
            },
        ]);
    }

    public create(user: IUserCreateDTO): Promise<IUser> {
        return User.create(user);
    }

    public getById(userId: string): Promise<IUser | null> {
        return User.findById(userId);
    }

    public updateById(
        userId: string,
        user: Partial<IUser>,
    ): Promise<IUser | null> {
        return User.findByIdAndUpdate(userId, user, { new: true });
    }

    public deleteById(userId: string): Promise<IUser | null> {
        return User.findByIdAndDelete(userId);
    }

    public getByEmail(email: string): Promise<IUser | null> {
        return User.findOne({ email });
    }

    public blockUser(userId: string): Promise<IUser | null> {
        return User.findByIdAndUpdate(
            userId,
            { isActive: false },
            { new: true },
        );
    }

    public unBlockUser(userId: string): Promise<IUser | null> {
        return User.findByIdAndUpdate(
            userId,
            { isActive: true },
            { new: true },
        );
    }
}

export const userRepository = new UserRepository();

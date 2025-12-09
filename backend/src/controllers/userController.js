import { StatusCodes } from "http-status-codes";

export const authMe = async (req, res) => {
    try {
        const user = req.user;
        return res.status(StatusCodes.OK).json({ user });
    } catch (error) {
        console.error("Error in authMe:", error);
        return res
            .status(StatusCodes.INTERNAL_SERVER_ERROR)
            .json({ message: "Internal server error" });
    }
};

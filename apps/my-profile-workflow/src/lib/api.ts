export const formatHeader = (
	accessToken: string
): Record<'Authorization', string> => {
	return { Authorization: `Bearer ${accessToken}` };
};

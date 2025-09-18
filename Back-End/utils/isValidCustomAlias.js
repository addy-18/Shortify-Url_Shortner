// Helper function to validate custom alias format
const isValidCustomAlias = (alias) => {
    const aliasRegex = /^[a-zA-Z0-9_-]{3,20}$/;
    return aliasRegex.test(alias);
};
export default isValidCustomAlias;
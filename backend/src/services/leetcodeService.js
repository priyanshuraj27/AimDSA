const LEETCODE_GRAPHQL = "https://leetcode.com/graphql";

const recentSubmissionsQuery = `
    query getRecentSubmissions($username: String!, $limit: Int!) {
        recentSubmissionList(username: $username, limit: $limit) {
            title
            titleSlug
            timestamp
            statusDisplay
            lang
        }
    }
`;

const bioQuery = `
    query userPublicProfile($username: String!) {
        matchedUser(username: $username) {
            username
            profile {
                aboutMe
                ranking
                userAvatar
                realName
                reputation
            }
        }
    }
`;

/**
 * Fetches user profile/bio from LeetCode
 * @param {string} username - LeetCode username
 * @returns {Promise<Object>} - Object with success boolean and data/error
 */
export const getUserBio = async (username) => {
    try {
        const response = await fetch(LEETCODE_GRAPHQL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Referer": "https://leetcode.com",
                "User-Agent": "AimDSALeetProfileFetcher/1.0",
            },
            body: JSON.stringify({
                operationName: "userPublicProfile",
                variables: { username },
                query: bioQuery,
            }),
        });

        if (!response.ok) {
            return {
                success: false,
                error: `LeetCode API returned status ${response.status}`
            };
        }

        const data = await response.json();

        // Check for GraphQL errors
        if (data.errors) {
            return {
                success: false,
                error: data.errors[0]?.message || "GraphQL query failed"
            };
        }

        // Check if user exists
        if (!data.data || !data.data.matchedUser) {
            return {
                success: false,
                error: "User not found"
            };
        }

        return {
            success: true,
            profile: data.data.matchedUser
        };

    } catch (error) {
        console.error("LeetCode Service Error:", error);
        return {
            success: false,
            error: error.message || "Failed to fetch profile from LeetCode"
        };
    }
};

/**
 * Fetches recent submissions for a LeetCode user
 * @param {string} username - LeetCode username
 * @param {number} limit - Number of recent submissions to fetch (default: 2)
 * @returns {Promise<Object>} - Object with success boolean and data/error
 */
export const getRecentSubmissions = async (username, limit = 2) => {
    try {
        const response = await fetch(LEETCODE_GRAPHQL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Referer": "https://leetcode.com",
                "User-Agent": "AimDSALeetProfileFetcher/1.0",
            },
            body: JSON.stringify({
                operationName: "getRecentSubmissions",
                variables: { username, limit },
                query: recentSubmissionsQuery,
            }),
        });

        if (!response.ok) {
            return {
                success: false,
                error: `LeetCode API returned status ${response.status}`
            };
        }

        const data = await response.json();

        // Check for GraphQL errors
        if (data.errors) {
            return {
                success: false,
                error: data.errors[0]?.message || "GraphQL query failed"
            };
        }

        // Check if user exists or has private profile
        if (!data.data || !data.data.recentSubmissionList) {
            return {
                success: false,
                error: "User not found or profile is private"
            };
        }

        return {
            success: true,
            submissions: data.data.recentSubmissionList
        };

    } catch (error) {
        console.error("LeetCode Service Error:", error);
        return {
            success: false,
            error: error.message || "Failed to fetch submissions from LeetCode"
        };
    }
};

/**
 * Verifies if a specific problem was solved by checking recent submissions
 * @param {string} username - LeetCode username
 * @param {string} titleSlug - The problem's title slug (e.g., "two-sum")
 * @param {number} limit - Number of recent submissions to check
 * @returns {Promise<Object>} - Verification result
 */
export const verifyProblemSolved = async (username, titleSlug, limit = 2) => {
    const result = await getRecentSubmissions(username, limit);

    if (!result.success) {
        return result;
    }

    // Check if the problem's titleSlug exists in recent submissions
    const found = result.submissions.some(
        submission => submission.titleSlug === titleSlug
    );

    return {
        success: true,
        verified: found,
        submissions: result.submissions
    };
};

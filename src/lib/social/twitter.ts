import { TwitterApi } from 'twitter-api-v2';
import { AiNewsArticle } from '../types/ai-news';
import { siteMetadata } from '../seo/siteMetadata';

// Initialize the client only if keys are present
let twitterClient: TwitterApi | null = null;

if (
  process.env.TWITTER_API_KEY &&
  process.env.TWITTER_API_SECRET &&
  process.env.TWITTER_ACCESS_TOKEN &&
  process.env.TWITTER_ACCESS_SECRET
) {
  twitterClient = new TwitterApi({
    appKey: process.env.TWITTER_API_KEY,
    appSecret: process.env.TWITTER_API_SECRET,
    accessToken: process.env.TWITTER_ACCESS_TOKEN,
    accessSecret: process.env.TWITTER_ACCESS_SECRET,
  });
}

/**
 * Publishes a high-signal article to Twitter automatically.
 */
export async function publishIntelligenceToTwitter(article: AiNewsArticle) {
  if (!twitterClient) {
    console.warn('[Twitter] Cannot publish: Missing Twitter API credentials in environment.');
    return false;
  }

  try {
    // Determine the insight (Gemma generated or fallback)
    let insight = article.whyItMatters?.[0];
    if (!insight) {
      insight = article.summary || article.dek || 'New AI development tracked.';
    }

    // Format: Title \n\n Insight \n\n Link
    // Max chars for a tweet is 280. 
    // Link is 23 chars. 
    // Let's ensure we truncate nicely if it's too long.
    const baseUrl = siteMetadata.url;
    const articleUrl = `${baseUrl}/news/${article.slug}`;

    let tweetText = `🚨 ${article.title}\n\n${insight}\n\n${articleUrl}`;

    if (tweetText.length > 280) {
      // Need to truncate insight
      const availableSpace = 280 - (article.title.length + articleUrl.length + 12); // 12 is for emojis, newlines, etc.
      if (availableSpace > 10) {
        insight = insight.substring(0, availableSpace - 3) + '...';
        tweetText = `🚨 ${article.title}\n\n${insight}\n\n${articleUrl}`;
      } else {
        // Just title and link
        tweetText = `🚨 ${article.title}\n\n${articleUrl}`;
      }
    }

    // Fire the tweet
    const response = await twitterClient.v2.tweet(tweetText);
    console.log(`[Twitter] Successfully published article: ${article.slug}. Tweet ID: ${response.data.id}`);
    return true;
  } catch (error) {
    console.error('[Twitter] Failed to publish article:', error);
    return false;
  }
}

import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Use a basic User-Agent to avoid initial bot blocking
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const $ = cheerio.load(data);

    // Extract basic metadata using OpenGraph and common selectors
    const eventData = {
      title: $('meta[property="og:title"]').attr('content') || $('title').text() || '',
      description: $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content') || '',
      location: $('meta[property="og:street-address"]').attr('content') || '', // Standard OG location may vary
      date: $('meta[property="og:start-date"]').attr('content') || '',
      image: $('meta[property="og:image"]').attr('content') || '',
      source_url: url,
    };

    return NextResponse.json(eventData);
  } catch (error: any) {
    console.error('Scraping error:', error.message);
    return NextResponse.json({ error: 'Failed to scrape the URL. Falling back to manual entry.' }, { status: 500 });
  }
}

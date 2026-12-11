import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Subscription from '@/models/Subscription';
import { requireAdmin } from '@/middleware/auth';
import { contains } from '@/lib/search';

const sorts: Record<string, Record<string, 1 | -1>> = {
  newest: { subscribedAt: -1, _id: -1 },
  oldest: { subscribedAt: 1, _id: 1 },
  email: { email: 1 },
};

const noneYet = { active: 0, unsubscribed: 0 };

async function getSubscriptionsHandler(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const limit = Math.max(1, Number(searchParams.get('limit')) || 20);
    const status = searchParams.get('status') ?? '';
    const search = searchParams.get('search');
    const sort = sorts[searchParams.get('sort') ?? ''] ?? sorts.newest;

    const filter = search ? { email: contains(search) } : {};
    const query = status in noneYet ? { ...filter, status } : filter;

    const [subscriptions, total, byStatus] = await Promise.all([
      Subscription.find(query)
        .select('-ipAddress -userAgent')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Subscription.countDocuments(query),
      // For the status tabs, so of everyone the search matches.
      Subscription.aggregate<{ _id: string; count: number }>([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    return NextResponse.json({
      subscriptions,
      pagination: { total, pages: Math.ceil(total / limit) },
      stats: {
        ...noneYet,
        ...Object.fromEntries(byStatus.map(({ _id, count }) => [_id, count])),
      },
    });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscriptions' },
      { status: 500 }
    );
  }
}

async function deleteSubscriptionHandler(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const result = await Subscription.deleteOne({ email: email.toLowerCase() });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Subscription deleted successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error deleting subscription:', error);
    return NextResponse.json(
      { error: 'Failed to delete subscription' },
      { status: 500 }
    );
  }
}

export const GET = requireAdmin(getSubscriptionsHandler);
export const DELETE = requireAdmin(deleteSubscriptionHandler);

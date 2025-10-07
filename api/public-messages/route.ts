import dbConnect from '@/app/lib/dbConnect';
import UserModel from '@/app/model/User';

export async function GET() {
  await dbConnect();
  try {
    const results = await UserModel.aggregate([
      { $unwind: '$messages' },
      { $sort: { 'messages.createdAt': -1 } },
      { $limit: 20 },
      {
        $project: {
          _id: 0,
          content: '$messages.content',
          createdAt: '$messages.createdAt',
          username: '$username',
        },
      },
    ]).exec();

    return Response.json({ success: true, messages: results }, { status: 200 });
  } catch (error) {
    console.error('Error fetching public messages:', error);
    return Response.json(
      { success: false, message: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}



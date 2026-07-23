// import { NextRequest, NextResponse } from "next/server";
// import prisma from "@/db/prisma";
// import {
//   ConversationPlatform,
//   ConversationStatus,
//   MessageDirection,
// } from "@prisma/client";

// function mocksAreEnabled() {
//   return (
//     process.env.NODE_ENV === "development" &&
//     process.env.ENABLE_CONVERSATION_MOCKS === "true"
//   );
// }

// /**
//  * POST /api/dev/mock-conversation
//  *
//  * Creates or refreshes a dummy Instagram conversation in the local database.
//  */
// export async function POST(request: NextRequest) {
//   if (!mocksAreEnabled()) {
//     return NextResponse.json(
//       { error: "Mock conversations are disabled" },
//       { status: 404 },
//     );
//   }

//   try {
//     const body = await request.json().catch(() => ({}));

//     const displayName =
//       typeof body.displayName === "string" && body.displayName.trim()
//         ? body.displayName.trim()
//         : "Local Test Customer";

//     const platform =
//       body.platform === "FACEBOOK"
//         ? ConversationPlatform.FACEBOOK
//         : ConversationPlatform.INSTAGRAM;

//     const platformUserId =
//       platform === ConversationPlatform.FACEBOOK
//         ? "LOCAL_TEST_FACEBOOK_USER"
//         : "LOCAL_TEST_INSTAGRAM_USER";

//     const username =
//       platform === ConversationPlatform.FACEBOOK
//         ? "local.facebook.test"
//         : "local_test_customer";

//     const conversation = await prisma.conversation.upsert({
//       where: {
//         platform_platformUserId: {
//           platform,
//           platformUserId,
//         },
//       },
//       update: {
//         displayName,
//         username,
//         status: ConversationStatus.NEW,
//         unreadCount: 3,
//         lastMessageAt: new Date(),
//       },
//       create: {
//         platform,
//         platformUserId,
//         username,
//         displayName,
//         status: ConversationStatus.NEW,
//         unreadCount: 3,
//         lastMessageAt: new Date(),
//       },
//     });

//     // Remove only messages belonging to this dedicated test conversation.
//     await prisma.message.deleteMany({
//       where: {
//         conversationId: conversation.id,
//       },
//     });

//     const now = new Date();

//     await prisma.message.createMany({
//       data: [
//         {
//           conversationId: conversation.id,
//           senderId: platformUserId,
//           direction: MessageDirection.INBOUND,
//           text: "Hi, I am interested in installing a solar system.",
//           createdAt: new Date(now.getTime() - 30 * 60 * 1000),
//         },
//         {
//           conversationId: conversation.id,
//           senderId: "FUJI_CRM",
//           direction: MessageDirection.OUTBOUND,
//           text: "Thank you for contacting Fuji Solar. What system capacity are you looking for?",
//           createdAt: new Date(now.getTime() - 25 * 60 * 1000),
//         },
//         {
//           conversationId: conversation.id,
//           senderId: platformUserId,
//           direction: MessageDirection.INBOUND,
//           text: "I need approximately 5 kW for my house in Madurai.",
//           createdAt: new Date(now.getTime() - 20 * 60 * 1000),
//         },
//         {
//           conversationId: conversation.id,
//           senderId: platformUserId,
//           direction: MessageDirection.INBOUND,
//           text: "My name is Local Test Customer. My phone number is 9876543210.",
//           createdAt: new Date(now.getTime() - 15 * 60 * 1000),
//         },
//         {
//           conversationId: conversation.id,
//           senderId: "FUJI_CRM",
//           direction: MessageDirection.OUTBOUND,
//           text: "[Note] Customer is interested in a 5 kW residential solar system.",
//           createdAt: new Date(now.getTime() - 10 * 60 * 1000),
//         },
//         {
//           conversationId: conversation.id,
//           senderId: platformUserId,
//           direction: MessageDirection.INBOUND,
//           text: "My address is 12 Test Street, Anna Nagar, Madurai - 625020.",
//           createdAt: now,
//         },
//       ],
//     });

//     await prisma.conversation.update({
//       where: {
//         id: conversation.id,
//       },
//       data: {
//         unreadCount: 3,
//         lastMessageAt: now,
//       },
//     });

//     return NextResponse.json({
//       success: true,
//       message: "Dummy conversation created",
//       conversationId: conversation.id,
//     });
//   } catch (error) {
//     console.error("Failed to create mock conversation:", error);

//     return NextResponse.json(
//       { error: "Failed to create mock conversation" },
//       { status: 500 },
//     );
//   }
// }

// /**
//  * DELETE /api/dev/mock-conversation
//  *
//  * Removes the dedicated dummy conversation and its messages.
//  */
// export async function DELETE() {
//   if (!mocksAreEnabled()) {
//     return NextResponse.json(
//       { error: "Mock conversations are disabled" },
//       { status: 404 },
//     );
//   }

//   try {
//     const conversation = await prisma.conversation.findUnique({
//       where: {
//         platform_platformUserId: {
//           platform: ConversationPlatform.INSTAGRAM,
//           platformUserId: "LOCAL_TEST_INSTAGRAM_USER",
//         },
//       },
//     });

//     if (!conversation) {
//       return NextResponse.json({
//         success: true,
//         message: "No dummy conversation exists",
//       });
//     }

//     // Messages are deleted automatically because the relation uses onDelete: Cascade.
//     await prisma.conversation.delete({
//       where: {
//         id: conversation.id,
//       },
//     });

//     return NextResponse.json({
//       success: true,
//       message: "Dummy conversation deleted",
//     });
//   } catch (error) {
//     console.error("Failed to delete mock conversation:", error);

//     return NextResponse.json(
//       { error: "Failed to delete mock conversation" },
//       { status: 500 },
//     );
//   }
// }

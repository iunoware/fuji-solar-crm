"use client";

import { useState } from "react";
import { Send, MessageSquare, CornerDownRight } from "lucide-react";

interface Comment {
  id: string;
  userName: string;
  role: string;
  time: string;
  comment: string;
  replies?: Comment[];
}

interface CommentsTabProps {
  comments: Comment[];
  onAddComment: (commentText: string) => void;
}

export default function CommentsTab({ comments, onAddComment }: CommentsTabProps) {
  const [inputText, setInputText] = useState("");
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyInputText, setReplyInputText] = useState("");

  const handleSend = () => {
    if (!inputText.trim()) return;
    onAddComment(inputText.trim());
    setInputText("");
  };

  const handleSendReply = (parentCommentId: string) => {
    if (!replyInputText.trim()) return;
    // For mockup, let's append reply directly or display a toast
    onAddComment(`[Reply to comment] ${replyInputText.trim()}`);
    setReplyInputText("");
    setActiveReplyId(null);
  };

  const getInitials = (name: string) => {
    if (!name || typeof name !== "string") return "U";
    return (
      name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "U"
    );
  };

  const getAvatarBg = (role: string) => {
    if (role === "Super Admin") return "bg-amber-500 text-white border-transparent";
    return "bg-[#1d6fa4] text-white border-transparent";
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center justify-between select-none">
        <span className="flex items-center gap-1.5">
          <MessageSquare size={14} className="text-[#1d6fa4]" />
          Workspace Discussion
        </span>
        <span className="text-slate-450 font-normal">({comments.length} Notes)</span>
      </h3>

      {/* Discussion List */}
      <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-1">
        {comments.length === 0 ? (
          <span className="text-xs text-slate-400 italic py-4 text-center">
            No comments or administrative notes posted on this proposal.
          </span>
        ) : (
          comments.map((c) => {
            const isReply = c.comment.startsWith("[Reply");
            const cleanText = isReply ? c.comment.replace(/^\[Reply.*?\]\s*/, "") : c.comment;

            return (
              <div key={c.id} className={`flex flex-col gap-2 ${isReply ? "pl-8 border-l border-slate-100" : ""}`}>
                <div className="flex gap-2.5 items-start">
                  
                  {/* Icon Avatar */}
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-[10px] border shadow-inner shrink-0 ${getAvatarBg(c.role)}`}>
                    {getInitials(c.userName)}
                  </div>

                  {/* Comment Details */}
                  <div className="flex-1 flex flex-col gap-1 min-w-0 bg-slate-50 border border-slate-150/40 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      {isReply && <CornerDownRight size={10} className="text-slate-400 shrink-0" />}
                      <span className="font-extrabold text-slate-800">{c.userName}</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase select-none tracking-wider">
                        ({c.role})
                      </span>
                      <span className="text-[9px] text-slate-400 font-medium ml-auto">{c.time}</span>
                    </div>

                    <p className="m-0 text-slate-700 leading-relaxed font-semibold mt-1">
                      {cleanText}
                    </p>
                  </div>
                </div>

                {/* Inline Actions */}
                {!isReply && (
                  <div className="pl-10 flex items-center gap-3 text-[10px] text-slate-400 select-none">
                    <button
                      onClick={() => setActiveReplyId(activeReplyId === c.id ? null : c.id)}
                      className="font-bold hover:text-[#1d6fa4] transition cursor-pointer border-none bg-transparent"
                    >
                      Reply
                    </button>
                  </div>
                )}

                {/* Reply Form */}
                {activeReplyId === c.id && (
                  <div className="pl-10 flex gap-2 items-center animate-in slide-in-from-top-2 duration-150">
                    <input
                      type="text"
                      placeholder={`Reply to ${c.userName}...`}
                      value={replyInputText}
                      onChange={(e) => setReplyInputText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendReply(c.id);
                      }}
                      className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                    />
                    <button
                      onClick={() => handleSendReply(c.id)}
                      className="px-2.5 py-1.5 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-lg transition font-bold text-[10.5px] cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Main Comment Box Form */}
      <div className="flex gap-2.5 items-center border-t border-slate-100 pt-4 mt-2">
        <input
          type="text"
          placeholder="Write a comment or post administrative notes..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#1d6fa4]/10 focus:border-[#1d6fa4] text-slate-700 font-medium placeholder-slate-400 transition"
        />
        <button
          type="button"
          onClick={handleSend}
          className="p-2 bg-[#1d6fa4] text-white rounded-xl hover:bg-[#15537c] transition cursor-pointer border-none shadow-sm shadow-[#1d6fa4]/10 active:scale-95 flex items-center justify-center shrink-0"
          title="Send comment"
        >
          <Send size={14} />
        </button>
      </div>

    </div>
  );
}

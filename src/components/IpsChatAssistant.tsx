/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Loader2, Bot, User, CornerDownLeft, HelpCircle } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export default function IpsChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-init',
      role: 'assistant',
      text: `반갑습니다! 통합체계지원(IPS) 지능형 종합 상담 어드바이저입니다.
      
저는 군수 분석 표준(MIL-STD-1388-1A/2B, GEIA-STD-0007, S1000D), 신뢰성/정비도/가용도(RAM) 공식, 예비품 예측 모델, 그리고 FMEA 치명도 설계에 대하여 정밀한 공학적 답변을 드릴 수 있습니다.
궁금하신 규격이나 계산 방안에 대해 자유롭게 질문해 주십시오.`
    }
  ]);
  
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = customPrompt || inputPrompt;
    if (!promptToSend.trim()) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      text: promptToSend
    };

    setMessages(prev => [...prev, userMessage]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          history: messages.map(m => ({ role: m.role, text: m.text }))
        })
      });
      const data = await response.json();
      if (data.success) {
        const assistantMessage: Message = {
          id: `msg-${Date.now()}-assistant`,
          role: 'assistant',
          text: data.text
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        const errorMessage: Message = {
          id: `msg-${Date.now()}-err`,
          role: 'assistant',
          text: `상담 어드바이저 오류: ${data.error || '답변 도출에 실패했습니다.'}`
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (err: any) {
      const errorMessage: Message = {
        id: `msg-${Date.now()}-err`,
        role: 'assistant',
        text: `서버 네트워크 연결 실패: ${err.message}`
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickQueries = [
    { label: 'SMR 코드 체계 (PAFFF 등) 해석', prompt: 'MIL-STD-1388 SMR 코드에서 PAFFF, PCFFF, KBFLF의 정확한 위치별 정비 의미와 권한 차이를 표 형태로 일목요연하게 알려줘.' },
    { label: '고장율(MTBF) 및 가용도 산출 공식', prompt: '수명주기공학에서 체계가동도(Ao) 산출식과 각 변수(MTBF, MTTR, MLDT, ALDT)의 기여도를 설명해주고, 가동도 향상 방안을 수립하는 공학적 프로세스를 요약해줘.' },
    { label: 'MIL-STD-1629A FMEA 지침', prompt: '군수 FMEA 표준인 MIL-STD-1629A 규격에 따른 치명도(Criticality) 평가 방법론과 위험우선순위(RPN) 산정 시 방산분야 특화 가중치 적용 방안을 제시해줘.' },
    { label: 'S1000D 기술교범의 장점', prompt: 'S1000D 국제 표준 기술교범 사양을 적용하여 데이터 모듈(DM)을 빌드했을 때, 이전 레거시 PDF 교범 대비 유지보수 정합성과 보급 보장 면에서 가지는 장점을 상세 분석해줘.' }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col h-[550px] justify-between" id="ips-intelligent-chat-view">
      <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
            <Bot className="text-brand-orange animate-pulse" size={18} />
            IPS 군수공학 지능형 AI 컨설턴트
          </h3>
          <p className="text-slate-400 text-xs">MIL-STD, GEIA-STD, S1000D 및 신뢰성 공학 관련 실시간 질의답변</p>
        </div>
        <span className="text-[10px] bg-orange-50 text-brand-orange font-extrabold px-2.5 py-1 rounded-md border border-brand-orange/20">
          ● AI Consultant Online
        </span>
      </div>

      {/* Chat scroll container */}
      <div className="flex-1 my-4 overflow-y-auto pr-1 space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex gap-3.5 max-w-[85%] ${
              msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            <div className={`p-2.5 rounded-full h-8 w-8 flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-brand-navy text-white' : 'bg-orange-100 text-brand-orange font-bold'
            }`}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>

            <div className={`rounded-2xl p-4 text-xs leading-relaxed whitespace-pre-line border shadow-xs ${
              msg.role === 'user' 
                ? 'bg-brand-navy border-brand-navy/80 text-white rounded-tr-none' 
                : 'bg-slate-50 border-slate-100 text-slate-700 rounded-tl-none font-medium'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%]">
            <div className="p-2.5 rounded-full h-8 w-8 flex items-center justify-center bg-orange-100 text-brand-orange shrink-0">
              <Loader2 size={14} className="animate-spin" />
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs text-slate-500 flex items-center gap-1.5 font-bold">
              <Sparkles className="text-brand-orange animate-pulse" size={14} />
              군수 LSA 기준 및 MIL 표준 규칙을 정밀 검색 중...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick recommended chips */}
      <div className="pb-3 text-xs border-t border-slate-50 pt-3">
        <div className="text-slate-400 font-extrabold mb-2 flex items-center gap-1 uppercase tracking-wider text-[10px]">
          <HelpCircle size={13} className="text-slate-400" />
          자주 묻는 군수 지식 질의
        </div>
        <div className="flex flex-wrap gap-2">
          {quickQueries.map((query, idx) => (
            <button 
              key={idx}
              onClick={() => handleSendMessage(query.prompt)}
              className="text-[10px] font-extrabold text-slate-600 border border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-100 p-2 rounded-lg transition-colors cursor-pointer text-left"
            >
              {query.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input section */}
      <div className="flex gap-2 items-center pt-3 border-t border-slate-100">
        <textarea 
          placeholder="여기에 군수 공학 관련 표준 질문을 작성하십시오... (Shift+Enter 줄바꿈, Enter 전송)"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-brand-orange p-2.5 rounded-xl text-xs h-12 resize-none focus:outline-none transition-colors font-medium"
        />
        <button 
          onClick={() => handleSendMessage()}
          disabled={isLoading || !inputPrompt.trim()}
          className="p-3 bg-brand-orange hover:bg-brand-orange-hover disabled:bg-slate-100 text-white disabled:text-slate-400 rounded-xl transition-all h-12 w-12 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}

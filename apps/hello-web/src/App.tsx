import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { HelloResponse, Message, MessageListResponse } from '@forge/contracts'
import './App.css'

const apiUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, { ...init, signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(`请求失败（${response.status}），请检查 API、数据库及迁移。`)
  return response.json() as Promise<T>
}

export default function App() {
  const [hello, setHello] = useState<HelloResponse>()
  const [apiError, setApiError] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('Hello from Web')
  const [notice, setNotice] = useState('可选：启动 PostgreSQL 并运行迁移后，验证数据读写。')
  const [busy, setBusy] = useState(false)
  async function connect() {
    setApiError('')
    try { setHello(await request<HelloResponse>('/api/hello')) }
    catch (error) { setHello(undefined); setApiError(error instanceof Error ? error.message : '无法连接 API') }
  }
  useEffect(() => {
    let active = true
    void request<HelloResponse>('/api/hello').then((result) => {
      if (active) setHello(result)
    }).catch((error: unknown) => {
      if (active) setApiError(error instanceof Error ? error.message : '无法连接 API')
    })
    return () => { active = false }
  }, [])
  async function loadMessages() {
    setBusy(true)
    try {
      const result = await request<MessageListResponse>('/api/messages')
      setMessages(result.messages)
      setNotice(`已从 PostgreSQL 读取 ${result.messages.length} 条记录。`)
    } catch (error) { setNotice(error instanceof Error ? error.message : '读取失败') }
    finally { setBusy(false) }
  }
  async function saveMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!text.trim()) return
    setBusy(true)
    try {
      await request<Message>('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: text.trim() }) })
      setMessages((await request<MessageListResponse>('/api/messages')).messages)
      setNotice('保存成功，记录已经写入 PostgreSQL。')
    } catch (error) { setNotice(error instanceof Error ? error.message : '保存失败') }
    finally { setBusy(false) }
  }
  return (
    <main className="shell">
      <header><a className="brand" href="/" aria-label="Forge 首页">forge<span> / </span>hello</a><span className="tag">WEB · REACT + TYPESCRIPT</span></header>
      <section className="intro"><p className="eyebrow">从一个想法开始</p><h1>Hello World<span>.</span></h1><p className="description">Forge 的第一个页面。网站、App 与后端各自运行，从这里开始构建你的下一个项目。</p></section>
      <section className="panel" aria-labelledby="api-title">
        <div className="panel-heading"><h2 id="api-title">后端连接</h2><span className="tag">FASTIFY API</span></div>
        <p className="api-message" aria-live="polite">{hello?.message ?? (apiError ? '尚未连接' : '正在连接…')}</p>
        <p className="muted" role={apiError ? 'alert' : undefined}>{apiError || (hello ? `${hello.service} · ${hello.environment}` : '请先启动 hello-api。')}</p>
        <button className="secondary" onClick={() => void connect()}>重新连接</button>
      </section>
      <section className="panel" aria-labelledby="db-title">
        <div className="panel-heading"><h2 id="db-title">第一条数据</h2><span className="tag">POSTGRESQL</span></div>
        <form onSubmit={(event) => void saveMessage(event)}><label htmlFor="message">写一句问候</label><div className="form-row"><input id="message" value={text} onChange={(event) => setText(event.target.value)} maxLength={280} required placeholder="Hello from Web" /><button disabled={busy || !text.trim()} type="submit">{busy ? '处理中…' : '保存问候'}</button></div></form>
        <div className="records-heading"><p className="muted" aria-live="polite">{notice}</p><button className="text-button" disabled={busy} onClick={() => void loadMessages()}>读取记录</button></div>
        {messages.length > 0 && <ul className="messages">{messages.map((message) => <li key={message.id}><span>{message.text}</span><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString('zh-CN')}</time></li>)}</ul>}
      </section>
      <footer>一个仓库，多个独立产品。<span>Forge / Hello World</span></footer>
    </main>
  )
}

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

const backend = vi.hoisted(() => {
  const records: Array<Record<string, unknown>> = []
  const published: Array<Record<string, unknown>> = []
  const emptyProgress = { status: {}, projects: {}, checkpoints: {}, evidence: {}, notes: {}, noteUpdatedAt: {}, activities: [], quizBest: 0, focusSeconds: 0, workDays: {} }
  const api = {
    progress: {
      read: { query: vi.fn(async () => emptyProgress) },
      sync: { mutate: vi.fn(async ({ payload }: { payload: typeof emptyProgress }) => ({ payload, syncedAt: new Date().toISOString() })) },
    },
    content: {
      published: { query: vi.fn(async () => published.map(item => ({ ...item }))) },
      drafts: { query: vi.fn(async () => records.map(item => ({ ...item }))) },
      saveDraft: { mutate: vi.fn(async (input: { id: string; slug: string; kind: string; payload: Record<string, unknown> }) => {
        const record = { ...input, status: 'draft', version: 1, publishedPayload: null, publishedVersion: null, updatedAt: new Date().toISOString() }
        const index = records.findIndex(item => item.id === input.id)
        if (index < 0) records.push(record)
        else records[index] = record
        return record
      }) },
      validate: { query: vi.fn(async () => ({ valid: true, errors: [], warnings: [] })) },
      publish: { mutate: vi.fn(async ({ id }: { id: string }) => {
        const record = records.find(item => item.id === id)
        if (record) {
          record.status = 'published'
          record.publishedPayload = record.payload
          record.publishedVersion = record.version
          published.push({ id, kind: record.kind, slug: record.slug, version: record.version, payload: record.payload })
        }
        return { content: record, validation: { valid: true, errors: [], warnings: [] } }
      }) },
    },
    quiz: { grade: { mutate: vi.fn(async () => ({ isCorrect: true, correctIndex: 0, explanation: 'Doğru.' })) } },
  }
  return { api, records, published }
})

vi.mock('./api', () => ({ api: backend.api }))

beforeEach(() => { localStorage.clear(); localStorage.setItem('unreal-academy-state', JSON.stringify({ onboardingDismissed: true })); backend.records.length = 0; backend.published.length = 0; vi.clearAllMocks(); vi.stubEnv('VITE_LOCAL_ADMIN', 'false') })
afterEach(() => { cleanup(); vi.unstubAllEnvs() })

describe('student experience', () => {
  it('builds and saves a first-use plan using the learner selections', async () => {
    localStorage.clear()
    const user = userEvent.setup()
    render(<App />)
    expect(await screen.findByRole('dialog', { name: /Sana uygun öğrenme planını kuralım/i })).toBeTruthy()
    await user.selectOptions(screen.getByLabelText(/UE5 seviyen/i), 'some')
    await user.selectOptions(screen.getByLabelText(/Blueprint kullandın mı/i), 'true')
    await user.selectOptions(screen.getByLabelText(/Haftalık çalışma hedefi/i), '8')
    await user.selectOptions(screen.getByLabelText(/^Program$/i), 'horror')
    await user.click(screen.getByRole('button', { name: /AI sistemleri/i }))
    await user.click(screen.getByRole('button', { name: /Planımı oluştur/i }))
    const saved = JSON.parse(localStorage.getItem('unreal-academy-state')!)
    expect(saved.onboarding).toMatchObject({ level: 'some', usedBlueprint: true, goal: 'ai', weeklyHours: 8, program: 'horror' })
    expect(saved.onboardingDismissed).toBe(true)
    expect(await screen.findByText(/SANA ÖZEL ÖĞRENME PLANI/i)).toBeTruthy()
  })

  it('keeps the admin authoring screen closed without a server admin session', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Yönetim paneli/i }))
    expect(screen.getByText(/Yönetim alanına giriş gerekli/i)).toBeTruthy()
    expect(screen.queryByLabelText(/İçerik türü/i)).toBeNull()
  })

  it('opens a local-only admin panel when local development access is enabled', async () => {
    vi.stubEnv('VITE_LOCAL_ADMIN', 'true')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Yönetim paneli' })).toBeTruthy()
    expect(screen.getByText(/Taslaklar bu tarayıcının yerel kayıtlarına yazılır/i)).toBeTruthy()
  })

  it('adds a locally published quiz to the student quiz bank', async () => {
    const user = userEvent.setup()
    const originalConfirm = window.confirm
    window.confirm = () => true
    vi.stubEnv('VITE_LOCAL_ADMIN', 'true')
    try {
      render(<App />)
      await user.type(screen.getAllByLabelText(/^Başlık$/i)[1], 'Yerel Branch sorusu')
      await user.type(screen.getByLabelText(/Açıklama \/ soru \/ kullanım/i), 'Branch hangi pin türünü değerlendirir?')
      await user.type(screen.getByLabelText(/Cevap seçenekleri/i), 'Boolean | Vector | Event')
      await user.type(screen.getByLabelText(/Doğru seçenek sırası/i), '1')
      await user.click(screen.getByRole('button', { name: /^Taslak kaydet$/i }))
      await screen.findByText(/İçerik taslağı bu tarayıcıya kaydedildi/)
      await user.click(screen.getByRole('button', { name: /Doğrula ve yayınla/i }))
      await screen.findByText(/yerel öğrenci görünümünde yayımlandı/)
      await user.click(screen.getByRole('button', { name: /Quiz Merkezi/i }))
      expect(await screen.findByText(/9 SORU · SORU BANKASI/i)).toBeTruthy()
      expect(backend.api.quiz.grade.mutate).not.toHaveBeenCalled()
    } finally {
      window.confirm = originalConfirm
    }
  })

  it('publishes a local project into the student area without calling the server', async () => {
    const user = userEvent.setup()
    const originalConfirm = window.confirm
    window.confirm = () => true
    vi.stubEnv('VITE_LOCAL_ADMIN', 'true')
    try {
      render(<App />)
      await user.selectOptions(await screen.findByLabelText(/İçerik türü/i), 'project')
      await user.type(screen.getAllByLabelText(/^Başlık$/i)[1], 'Yerel kapı projesi')
      await user.type(screen.getByLabelText(/Açıklama \/ soru \/ kullanım/i), 'E ile açılan kapı oluştur ve dene.')
      await user.type(screen.getByLabelText(/Görevler/i), 'Blueprint oluştur{enter}Kapıyı test et')
      await user.click(screen.getByRole('button', { name: /^Taslak kaydet$/i }))
      await screen.findByText(/İçerik taslağı bu tarayıcıya kaydedildi/)
      await user.click(screen.getByRole('button', { name: /Doğrula ve yayınla/i }))
      await screen.findByText(/yerel öğrenci görünümünde yayımlandı/)
      await user.click(screen.getAllByRole('button', { name: /Projeler/i })[0])
      expect(await screen.findByRole('heading', { name: 'Yerel kapı projesi' })).toBeTruthy()
      expect(backend.api.content.saveDraft.mutate).not.toHaveBeenCalled()
    } finally {
      window.confirm = originalConfirm
    }
  })

  it('opening a lesson does not increment completed lessons', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Eğitimler/i }))
    await user.click(screen.getAllByRole('button', { name: /Dersi aç/i })[0])
    expect(screen.getByRole('dialog')).toBeTruthy()
    await user.click(screen.getAllByRole('checkbox')[0])
    expect(JSON.parse(localStorage.getItem('unreal-academy-state')!).status['ue-intro']).toBe('in_progress')
    expect(JSON.parse(localStorage.getItem('unreal-academy-state')!).checkpoints['ue-intro'][0]).toBe(true)
    expect(screen.getByRole('button', { name: /Dersi tamamla/i })).toBeTruthy()
  })

  it('only the explicit complete action marks a lesson completed', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Eğitimler/i }))
    await user.click(screen.getAllByRole('button', { name: /Dersi aç/i })[0])
    await user.click(screen.getByRole('button', { name: /Dersi tamamla/i }))
    expect(JSON.parse(localStorage.getItem('unreal-academy-state')!).status['ue-intro']).toBe('completed')
  })

  it('saves project task checkboxes locally', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByRole('button', { name: /Projeler/i })[0])
    await user.click(screen.getAllByRole('checkbox')[0])
    expect(JSON.parse(localStorage.getItem('unreal-academy-state')!).projects['first-room'][0]).toBe(true)
  })

  it('stores project delivery notes and test outcomes separately from task completion', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByRole('button', { name: /Projeler/i })[0])
    await user.click(screen.getAllByRole('button', { name: /Teslim kanıtı/i })[0])
    await user.type(screen.getByLabelText(/Kısa açıklama ve kendi notun/i), 'Kapı Blueprint’ini oluşturdum.')
    await user.selectOptions(screen.getByLabelText(/Test sonucu/i), 'passed')
    await user.click(screen.getByRole('button', { name: /Kanıtı kaydet/i }))
    const state = JSON.parse(localStorage.getItem('unreal-academy-state')!)
    expect(state.evidence['first-room']['0'].note).toBe('Kapı Blueprint’ini oluşturdum.')
    expect(state.evidence['first-room']['0'].testResult).toBe('passed')
    expect(state.projects['first-room']).toBeUndefined()
  })

  it('searches lesson objectives and opens the first match with Enter', async () => {
    const user = userEvent.setup()
    render(<App />)
    const search = screen.getByRole('textbox', { name: /Ders ve içerik ara/i })
    await user.type(search, 'Branch')
    expect(screen.getByText(/Ders · Ders başlığı alanında eşleşti/i)).toBeTruthy()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByRole('heading', { name: /Değişkenler ve Branch/i })).toBeTruthy()
  })

  it('gives quiz feedback and stores a perfect best score after all answers', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Quiz Merkezi/i }))
    await user.click(screen.getByRole('button', { name: /Quiz’i başlat/i }))
    const answers = ['Boolean koşulu','Mapping Context’in oyuncuya eklenmesi','Add to Viewport','NavMesh','Actor oyun dünyasında başladığında','Bir save slot kaydı','Parametreleri ana grafiği kopyalamadan değiştirmek','Parçacık efektleri']
    for (let i = 0; i < answers.length; i++) {
      await user.click(screen.getByRole('button', { name: new RegExp(answers[i]) }))
      expect(screen.getByText(/Doğru cevap/i)).toBeTruthy()
      await user.click(screen.getByRole('button', { name: i === answers.length - 1 ? /Sonucu kaydet/i : /Sonraki soru/i }))
    }
    expect(JSON.parse(localStorage.getItem('unreal-academy-state')!).quizBest).toBe(100)
  })

  it('publishes an authored project into the student project area', async () => {
    const user = userEvent.setup()
    const originalConfirm = window.confirm
    const originalFetch = window.fetch
    window.confirm = () => true
    window.fetch = vi.fn(async input => {
      const url = String(input)
      if (url.includes('/api/session')) return new Response(JSON.stringify({ authenticated: true, googleConfigured: true, user: { displayName: 'Admin', email: 'admin@example.com', role: 'admin' } }), { headers: { 'Content-Type': 'application/json' } })
      return new Response(JSON.stringify({}), { status: 404, headers: { 'Content-Type': 'application/json' } })
    }) as typeof fetch
    try {
      render(<App />)
      await user.click(screen.getByRole('button', { name: /Yönetim paneli/i }))
      await user.selectOptions(await screen.findByLabelText(/İçerik türü/i), 'project')
      await user.type(screen.getAllByLabelText(/^Başlık$/i)[1], 'Blueprint kapı projesi')
      await user.type(screen.getByLabelText(/Açıklama \/ soru \/ kullanım/i), 'E ile açılan bir kapı üret ve sonucu test et.')
      await user.type(screen.getByLabelText(/Görevler/i), 'Blueprint oluştur{enter}Kapıyı test et')
      await user.click(screen.getByRole('button', { name: /^Taslak kaydet$/i }))
      await screen.findByText(/İçerik taslağı server’a kaydedildi/)
      expect(JSON.parse(localStorage.getItem('unreal-academy-state')!).resources.map((item: { title: string }) => item.title)).toContain('Blueprint kapı projesi')
      await user.click(screen.getAllByRole('button', { name: /Doğrula ve yayınla/i })[0])
      await screen.findByText(/İçerik öğrenci alanında yayımlandı/)
      expect(backend.published).toHaveLength(1)
      await user.click(screen.getAllByRole('button', { name: /Projeler/i })[0])
      expect(await screen.findByRole('heading', { name: 'Blueprint kapı projesi' })).toBeTruthy()
    } finally {
      window.confirm = originalConfirm
      window.fetch = originalFetch
    }
  })
})

import { getMoodConfig } from '../constants/moods'
import { DiaryEntry } from '../types/diary'
import { Goal } from '../types/goal'
import { AITone, UserProfile } from '../types/profile'

type Bucket = 'overdue' | 'urgent' | 'today' | 'soon' | 'thisWeek' | 'later'

const HOUR = 3600000
const DAY = 24 * HOUR
const GROQ_TIMEOUT_MS = 12000
const RATE_LIMIT_COOLDOWN_MS = 30 * 60 * 1000
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const GROQ_MODEL = 'llama-3.1-8b-instant'

let skipGroqUntil = 0

function getGroqApiKey(): string {
	return (process.env.EXPO_PUBLIC_GROQ_API_KEY ?? '').trim()
}

function isLikelyGroqApiKey(apiKey: string): boolean {
	return /^[A-Za-z0-9\-_,.]{20,}$/.test(apiKey)
}

function getBucket(deadline: number, now: number): Bucket {
	const diff = deadline - now
	if (diff < 0) return 'overdue'
	if (diff <= 3 * HOUR) return 'urgent'
	if (diff <= DAY) return 'today'
	if (diff <= 3 * DAY) return 'soon'
	if (diff <= 7 * DAY) return 'thisWeek'
	return 'later'
}

const TEMPLATES: Record<Bucket, string[]> = {
	overdue: [
		'Срок «{title}» истёк. Ещё не поздно — заверши цель или честно отпусти её и иди дальше.',
		'«{title}» ждёт дольше срока. Один маленький шаг сегодня всё изменит.',
	],
	urgent: [
		'Осталось совсем немного времени на «{title}». Ты справишься — сделай последний рывок!',
		'Финишная прямая для «{title}»! Соберись, у тебя всё получится.',
	],
	today: [
		'Сегодня дедлайн по «{title}». Ты долго к этому шёл — доведи дело до конца!',
		'«{title}» нужно завершить сегодня. Вперёд, ты уже почти у цели!',
	],
	soon: [
		'«{title}» — совсем скоро. Спланируй следующий шаг прямо сейчас.',
		'До «{title}» пара дней. Маленькие шаги каждый день приближают к результату.',
	],
	thisWeek: [
		'На «{title}» есть ещё неделя. Отличное время двигаться уверенно и без спешки.',
		'У тебя есть время на «{title}» — используй его с умом, шаг за шагом.',
	],
	later: [
		'«{title}» — цель на перспективу. Начни с малого уже сегодня.',
		'Впереди достаточно времени для «{title}». Главное — не откладывать первый шаг.',
	],
}

function pick(list: string[]): string {
	return list[Math.floor(Math.random() * list.length)]
}

export function getOfflineMotivationForGoal(
	goal: Goal,
	now: number = Date.now(),
): string {
	const template = pick(TEMPLATES[getBucket(goal.deadline, now)])
	return template.replace('{title}', goal.title)
}

export function getOfflineDailyMotivation(
	goals: Goal[],
	now: number = Date.now(),
): string {
	const active = goals.filter(g => g.status === 'active')
	if (active.length === 0) {
		return 'Пока нет активных целей. Самое время поставить новую!'
	}

	const nearest = [...active].sort((a, b) => a.deadline - b.deadline)[0]
	return getOfflineMotivationForGoal(nearest, now)
}

function pluralizeUnit(
	count: number,
	one: string,
	few: string,
	many: string,
): string {
	const mod10 = count % 10
	const mod100 = count % 100

	if (mod10 === 1 && mod100 !== 11) return one
	if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return few
	return many
}

// Переводит миллисекунды в человекочитаемое "N дн. M ч." / "N ч." / "N мин."
function formatTimeLeft(diffMs: number): string {
	if (diffMs <= 0) return 'срок уже истёк'

	const totalMinutes = Math.max(Math.round(diffMs / 60000), 1)
	const days = Math.floor(totalMinutes / (24 * 60))
	const hours = Math.floor((totalMinutes % (24 * 60)) / 60)
	const minutes = totalMinutes % 60

	if (days >= 1) {
		const daysLabel = `${days} ${pluralizeUnit(days, 'день', 'дня', 'дней')}`
		if (hours === 0) return daysLabel
		return `${daysLabel} ${hours} ${pluralizeUnit(hours, 'час', 'часа', 'часов')}`
	}

	if (hours >= 1) {
		const hoursLabel = `${hours} ${pluralizeUnit(hours, 'час', 'часа', 'часов')}`
		if (minutes === 0) return hoursLabel
		return `${hoursLabel} ${minutes} ${pluralizeUnit(minutes, 'минуту', 'минуты', 'минут')}`
	}

	return `${minutes} ${pluralizeUnit(minutes, 'минуту', 'минуты', 'минут')}`
}

const TONE_INSTRUCTIONS: Record<AITone, string> = {
	friendly:
		'Тон: тёплый, дружелюбный и поддерживающий — как близкий человек, который искренне на стороне пользователя.',
	strict:
		'Тон: строгий тренер — требовательно, прямо, без утешений, с конкретным вызовом действовать здесь и сейчас.',
	philosophical:
		'Тон: сдержанно-философский — с лёгким размышлением о ценности времени и о том, что стоит за этой целью, без выспренности.',
}

const NEGATIVE_CONSTRAINTS =
	'Не используй клише и штампы (например: "верь в себя", "путь к цели", "свершения", "не сдавайся"). ' +
	'Пиши живым, естественным человеческим языком, как будто говоришь напрямую. ' +
	'Без markdown, без звёздочек, без кавычек. Ответ — 1-2 предложения на русском.'

function buildProfileContext(profile: UserProfile): string {
	const parts = [`Пользователя зовут ${profile.name}.`]

	if (profile.mainMotivator.trim()) {
		parts.push(
			`Его/её главная мотивация сейчас: ${profile.mainMotivator.trim()}.`,
		)
	}

	if (profile.hobbies?.trim()) {
		parts.push(
			`Увлечения пользователя: ${profile.hobbies.trim()} — при случае можешь ненавязчиво провести аналогию с этим, но не обязательно.`,
		)
	}

	return parts.join(' ')
}

function buildPrompt(
	goals: Goal[],
	profile?: UserProfile | null,
	latestEntry?: DiaryEntry | null,
): string {
	const active = goals.filter(g => g.status === 'active')
	const toneInstruction = TONE_INSTRUCTIONS[profile?.aiTone ?? 'friendly']
	const profileContext = profile ? buildProfileContext(profile) + '\n\n' : ''
	const hasEntryText = Boolean(latestEntry?.text?.trim())

	const nearestGoal = active.length
		? [...active].sort((a, b) => a.deadline - b.deadline)[0]
		: null
	const timeLeft = nearestGoal
		? formatTimeLeft(nearestGoal.deadline - Date.now())
		: ''
	const descriptionPart = nearestGoal?.description
		? ` Описание: ${nearestGoal.description}.`
		: ''
	const goalContext = nearestGoal
		? `Ближайшая по сроку цель: "${nearestGoal.title}".${descriptionPart} Времени до дедлайна: ${timeLeft}.`
		: 'Активных целей сейчас нет.'

	// Сценарий 1: есть реальная запись из дневника — реагируем на неё в первую очередь
	if (hasEntryText && latestEntry) {
		const moodLabel = getMoodConfig(latestEntry.mood).label
		return (
			`${profileContext}${goalContext}\n\n` +
			`Последняя запись пользователя в дневнике (настроение: ${moodLabel}):\n` +
			`${latestEntry.text.trim()}\n\n` +
			`В первую очередь отреагируй на то, что он написал: покажи, что ты услышал смысл и настроение. ` +
			`При необходимости мягко свяжи это с ближайшей целью, но не дави и не уходи в общие фразы. ` +
			`Обратись по имени, если оно известно.\n\n` +
			`${toneInstruction}\n${NEGATIVE_CONSTRAINTS}`
		)
	}

	// Сценарий 2: записи нет — короткий импульс по цели + приглашение написать строчку в дневник
	if (!nearestGoal) {
		return (
			`${profileContext}У пользователя пока нет активных целей и свежих записей в дневнике. ` +
			`Напиши короткое сообщение: предложи поставить цель или хотя бы одной строчкой описать, как проходит день.\n\n` +
			`${toneInstruction}\n${NEGATIVE_CONSTRAINTS}`
		)
	}

	return (
		`${profileContext}${goalContext}\n\n` +
		`Свежих записей в дневнике нет. Дай один короткий импульс по ближайшей цели и мягко предложи ` +
		`написать хотя бы одну строчку о том, как проходит день. Обратись по имени, если оно известно.\n\n` +
		`${toneInstruction}\n${NEGATIVE_CONSTRAINTS}`
	)
}

async function callGroq(prompt: string, apiKey: string): Promise<string> {
	const controller = new AbortController()
	const timeoutId = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS)

	const response = await fetch(GROQ_API_URL, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${apiKey}`,
		},
		body: JSON.stringify({
			model: GROQ_MODEL,
			messages: [{ role: 'user', content: prompt }],
			temperature: 0.6,
			max_tokens: 120,
		}),
		signal: controller.signal,
	}).finally(() => clearTimeout(timeoutId))

	if (!response.ok) {
		let message = `Groq error: ${response.status}`
		try {
			const errorData = await response.json()
			const apiMessage = errorData?.error?.message
			if (typeof apiMessage === 'string' && apiMessage.trim()) {
				message = `Groq error: ${response.status} ${apiMessage.trim()}`
			}
		} catch {
			// Keep a generic message when we cannot parse response body.
		}
		throw new Error(message)
	}

	const data = await response.json()
	const text = data?.choices?.[0]?.message?.content
	if (typeof text !== 'string' || !text.trim()) {
		throw new Error('Empty Groq response')
	}
	return text.trim()
}

export async function generateMotivation(
	goals: Goal[],
	profile?: UserProfile | null,
	latestEntry?: DiaryEntry | null,
): Promise<string> {
	const apiKey = getGroqApiKey()
	const now = Date.now()

	if (!apiKey) {
		return getOfflineDailyMotivation(goals, now)
	}

	if (!isLikelyGroqApiKey(apiKey)) {
		if (__DEV__) {
			console.log(
				'[AI motivation] Groq key format looks invalid, using offline fallback.',
			)
		}
		return getOfflineDailyMotivation(goals, now)
	}

	if (skipGroqUntil > now) {
		return getOfflineDailyMotivation(goals, now)
	}

	try {
		return await callGroq(buildPrompt(goals, profile, latestEntry), apiKey)
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		const shouldBackoff =
			message.includes('Groq error: 429') ||
			message.toLowerCase().includes('rate limit') ||
			message.toLowerCase().includes('too many requests')

		if (shouldBackoff) {
			skipGroqUntil = now + RATE_LIMIT_COOLDOWN_MS
		}

		if (__DEV__) {
			console.log(
				'[AI motivation] Live generation failed; using offline fallback.',
				message,
			)
		}
		return getOfflineDailyMotivation(goals, now)
	}
}

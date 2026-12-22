/* ------------------------------------------------------------------ *
 * Skill Tracer · i18n
 * 所有面向用户的文案都在这里取：字典来自 client.src/locales/{en,zh}.json，
 * 构建时由 scripts/build-client.mjs 注入成 ST_STRINGS。运行时把两份字典
 * 注册到 DSH 的 locale 服务（命名空间 'skill-tracer'），并跟随宿主的语言
 * 设置切换；未安装 locale 服务时（预览页 / 旧宿主）回落到英文。
 * ------------------------------------------------------------------ */

const ST_NS = 'skill-tracer'
const ST_FALLBACK_LOCALE = 'en'

/* 宿主 locale 服务（apply 时挂上）：读当前语言、拼本地化日期用 */
let ST_LOCALE_SERVICE = null
/* 当前翻译函数：用槽位注入的 t（每次语言切换会换一个新函数） */
let ST_TRANSLATE = null
let ST_LOCALE_ID = ST_FALLBACK_LOCALE

/* {name} 占位符替换：回退路径自己实现一份，和 locale 服务的语义一致 */
function stFormat(template, params) {
  const text = String(template)
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match,
  )
}

/* 英文单复数：{n} 为 1 时优先用 <key>.one 变体；zh 两种键文案相同 */
function stVariantKey(key, params) {
  if (!params || typeof params.n !== 'number') return key
  let rule = 'other'
  try {
    rule = new Intl.PluralRules(ST_LOCALE_ID).select(params.n)
  } catch (err) {
    rule = params.n === 1 ? 'one' : 'other'
  }
  if (rule === 'other') return key
  const dict = (ST_STRINGS && ST_STRINGS[ST_FALLBACK_LOCALE]) || {}
  return Object.prototype.hasOwnProperty.call(dict, key + '.' + rule) ? key + '.' + rule : key
}

/* 取一条文案：优先走宿主翻译（带语言回退链），否则用英文兜底 */
function tr(key, params) {
  const name = stVariantKey(key, params)
  if (typeof ST_TRANSLATE === 'function') return ST_TRANSLATE(name, params)
  const dict = (ST_STRINGS && ST_STRINGS[ST_FALLBACK_LOCALE]) || {}
  const text = Object.prototype.hasOwnProperty.call(dict, name) ? dict[name] : name
  return stFormat(text, params)
}

function stUseTranslate(translate) {
  if (typeof translate === 'function') ST_TRANSLATE = translate
}

/* 当前生效的语言（BCP 47）：用于 Intl 的月份 / 日期格式化 */
function stActiveLocale() {
  try {
    const snap = ST_LOCALE_SERVICE && ST_LOCALE_SERVICE.getSnapshot ? ST_LOCALE_SERVICE.getSnapshot() : null
    if (snap && typeof snap.active === 'string' && snap.active) return snap.active
  } catch (err) {
    /* 宿主 locale 服务异常时按英文处理，不让界面挂掉 */
  }
  return ST_FALLBACK_LOCALE
}

/* 视图每次渲染时同步：t 是槽位给的，语言 id 从宿主快照读 */
function stSyncLocale(translate) {
  stUseTranslate(translate)
  ST_LOCALE_ID = stActiveLocale()
}

/* 语言快照版本：切语言时翻译函数引用不变（namespace 绑定是稳定的），
   视图靠 revision 判断「这次渲染要不要重算带文案的结果」 */
function stLocaleRevision() {
  try {
    const snap = ST_LOCALE_SERVICE && ST_LOCALE_SERVICE.getSnapshot ? ST_LOCALE_SERVICE.getSnapshot() : null
    return snap && typeof snap.revision === 'number' ? snap.revision : 0
  } catch (err) {
    return 0
  }
}

/* 注册字典并绑定命名空间；在 apply 里调用一次即可 */
function stRegisterLocale(ctx) {
  const locale = ctx.locale
  if (!locale) return null
  ST_LOCALE_SERVICE = locale
  const register = () => locale.register(ST_NS, {
    en: ST_STRINGS.en,
    zh: ST_STRINGS.zh,
  })
  if (typeof ctx.effect === 'function') ctx.effect(register, 'skill-tracer: UI dictionaries')
  else register()
  const translate = locale.bind(ST_NS)
  stUseTranslate(translate)
  return translate
}

function stMonthShort(monthIndex) {
  try {
    return new Intl.DateTimeFormat(ST_LOCALE_ID, { month: 'short' }).format(new Date(2020, monthIndex, 1))
  } catch (err) {
    return String(monthIndex + 1)
  }
}

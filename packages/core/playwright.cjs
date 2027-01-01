const { expect } = require('@playwright/test')

/** Run on a freshly loaded page before interacting with it. */
async function checkPageDefaults(page, { maxLoadMs = 15000, minTextSize = 12 } = {}) {
    await page.waitForLoadState('load')
    await expect(page).toHaveTitle(/\S/)
    const meta = page.locator('meta[name="description"]')
    if (!/noindex/i.test((await page.locator('meta[name="robots"]').first().getAttribute('content', {timeout: 300}).catch(() => '')) || '')) {
        await expect(meta).toHaveCount(1)
        await expect(meta).toHaveAttribute('content', /\S/)
    }
    const load = await page.evaluate(() => performance.getEntriesByType('navigation')[0]?.loadEventEnd)
    expect(load, 'Не удалось измерить загрузку').toBeGreaterThan(0)
    expect(load, 'Превышено время загрузки страницы').toBeLessThanOrEqual(maxLoadMs)
	await page.evaluate(() => document.fonts.ready.then(() => undefined))
	const viewport = await page.locator('meta[name=viewport]').first().getAttribute('content', { timeout: 3000 })
	expect(viewport, 'Мобильный viewport должен учитывать ширину устройства').toMatch(/width\s*=\s*device-width/i)

	for (const tag of ['html', 'body']) {
		await expect(
			page.locator(tag),
			`${tag} должен отключать overscroll-behavior`
		).toHaveCSS('overscroll-behavior', 'none')
	}

	const overflow = await page.evaluate(
		() =>
			document.documentElement.scrollWidth -
			document.documentElement.clientWidth
	)
	expect(
		overflow,
		'Страница прокручивается по горизонтали'
	).toBeLessThanOrEqual(0)

	const controls = page.locator(
		'a[href], button:enabled, [role="button"], summary, input[type="checkbox"]:enabled, input[type="radio"]:enabled'
	)
	const missingPointer = await controls.evaluateAll(elements =>
		elements
			.filter(el => {
				const css = getComputedStyle(el)
				return (
					el.getClientRects().length &&
					css.visibility === 'visible' &&
					css.pointerEvents !== 'none' &&
					!el.closest('[inert], [aria-disabled="true"]') &&
					css.cursor !== 'pointer'
				)
			})
			.map(el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : ''))
	)
	expect(missingPointer, 'Кликабельные элементы без cursor: pointer').toEqual(
		[]
	)

    const defects = await page.evaluate(min => {
        const issues = []
        const visible = el => {
            const rect = el.getBoundingClientRect()
            const style = getComputedStyle(el)
            return rect.width > 1 && rect.height > 1 && style.visibility === "visible" &&
                style.opacity !== "0" && !el.closest('[inert],[hidden],[aria-hidden=true]') && rect.right > 0 && rect.left < innerWidth
        }
        for(const el of document.querySelectorAll('main p, main h1, main h2, main li')) {
            if (!visible(el) || !el.innerText.trim()) continue
            const css = getComputedStyle(el)
            if(parseFloat(css.fontSize) < min) issues.push('small text: '+el.tagName+' '+css.fontSize)
            if(parseFloat(css.lineHeight) < parseFloat(css.fontSize)*0.85) issues.push('line spacing: '+el.tagName)
        }
        const buttons = Array.from(document.querySelectorAll('button, [role=button]')).filter(visible)
        for(const el of buttons) {
            for(const attr of ['aria-expanded','aria-pressed','aria-disabled']) {
                const state = el.getAttribute(attr)
                if(state !== null && !['true','false'].includes(state) && !(attr==='aria-pressed' && state==='mixed')) issues.push('invalid '+attr)
            }
            if(el.matches(':disabled,[aria-disabled=true]') && getComputedStyle(el).cursor==='pointer' && getComputedStyle(el).pointerEvents!=='none') issues.push('disabled pointer: '+el.tagName+'#'+el.id)
            const next = el.nextElementSibling
            if(!next || !buttons.includes(next) || el.closest('[role=group],[role=toolbar]')) continue
            const a = el.getBoundingClientRect(), b = next.getBoundingClientRect()
            if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2 && getComputedStyle(el).position==='static' && getComputedStyle(next).position==='static') issues.push('overlapping buttons: '+el.tagName+'#'+el.id)
        }
        return issues
    }, minTextSize)
    expect(defects,'Проверьте шрифты, интервалы и состояния кнопок').toEqual([])

	await page.keyboard.press('Tab')
	const focused = page.locator(':focus-visible')
	await expect(focused).toBeVisible()
	await expect(focused).toBeInViewport()
	const hasIndicator = await focused.evaluate(el => {
		const css = getComputedStyle(el)
		return (
			(parseFloat(css.outlineWidth) > 0 &&
				css.outlineColor !== 'rgba(0, 0, 0, 0)') ||
			css.boxShadow !== 'none'
		)
	})
	expect(
		hasIndicator,
		'У первого элемента по Tab нет рамки или тени фокуса'
	).toBe(true)

	await page.emulateMedia({ reducedMotion: 'reduce' })
	await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
}

exports.checkPageDefaults = checkPageDefaults

/** Only exercise a caller-selected opener. Never click arbitrary controls. */
async function checkDialog(page, opener) {
  await opener.click()
  const modal = page.getByRole('dialog').or(page.getByRole('alertdialog'))
  await expect(modal).toBeVisible()
  await expect(modal).toHaveAccessibleName(/\S/)
  await expect(modal).toBeInViewport()
  const inside = () => modal.evaluate(el => el.contains(document.activeElement))
  await expect.poll(inside).toBe(true)
  for (const key of ['Shift+Tab', 'Tab']) {
    await page.keyboard.press(key)
    // Browser chrome can receive focus at the edge of a native modal.
    // A second Tab must return to the modal without reaching the page behind it.
    if (await modal.evaluate(el => el.matches('dialog:modal') && !document.hasFocus() && document.activeElement === document.body)) {
      await page.keyboard.press(key)
    }
    await expect.poll(inside).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(modal).toBeHidden()
  await expect(opener).toBeFocused()
}
exports.checkDialog = checkDialog

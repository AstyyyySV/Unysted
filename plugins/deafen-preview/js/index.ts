import { ToastActionCreators } from '@valenced/discord/actions'

export default plugin({
	start() {
		try {
			ToastActionCreators.open(`local-preview-${Date.now()}`, { text: 'Deafen Preview enabled — local-only preview.' } as any)
		} catch {}
	},
})

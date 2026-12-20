import { getModuleWithImportedPath } from '@valenced/discord/utils/modules/finders'
import { after } from '@valenced/patcher'
import { createElement } from 'react'
import { addButton, DeleteButton, watchButton } from './button'
import { watchSent } from './delete'

export default plugin({
	start({ cleanup }) {
		cleanup(
			watchSent(),
			watchButton(),
			getModuleWithImportedPath<any>(
				'modules/chat_input/native/ChatInput.tsx',
				mod => {
					cleanup(
						after(mod.default, 'type', res =>
							addButton(res, createElement(DeleteButton, { key: 'quick-delete' })),
						),
					)
				},
			),
		)
	},
})

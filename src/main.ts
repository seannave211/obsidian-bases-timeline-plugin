import { Plugin } from 'obsidian';
import { registerTimelineView } from './view/register';

export default class BasesTimelinePlugin extends Plugin {
	onload() {
		registerTimelineView(this);
	}
}

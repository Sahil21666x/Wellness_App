import React, { useState, useRef, useEffect } from 'react';
import Input from '../input';
import Label from '../Label';
import Card from '../Card';
import Button from '../Button';
import { sessionApi } from '../../lib/api';
import { message } from 'antd';

function AddSessionForm({ onSuccess, onClose }) {
	const [title, setTitle] = useState('');
	const [tags, setTags] = useState('');
	const [tagsError, setTagsError] = useState('');
	const [saving, setSaving] = useState(false);
	const [draftSaving, setDraftSaving] = useState(false);
	const [lastSaved, setLastSaved] = useState(null);
	const timer = useRef(null);
	const mounted = useRef(true);
// Autosave draft every 5 seconds after user stops typing
useEffect(() => {
	mounted.current = true;
	return () => { mounted.current = false; };
}, []);

useEffect(() => {
	if (!title && !tags) return;
	if (tagsError) return;
	if (timer.current) clearTimeout(timer.current);
	timer.current = setTimeout(() => {
		handleAutoSaveDraft();
	}, 5000);
	return () => {
		if (timer.current) clearTimeout(timer.current);
	};
	// eslint-disable-next-line
}, [title, tags]);

const handleAutoSaveDraft = async () => {
	if (!title && !tags) return;
	if (tagsError) return;
	setDraftSaving(true);
	try {
		const payload = {
			title,
			tags,
			status: 'draft',
		};
		await sessionApi.saveDraft(payload);
		setLastSaved(new Date());
	} catch (err) {
		// Optionally: message.error('Auto-save draft failed');
	} finally {
		if (mounted.current) setDraftSaving(false);
	}
};

const handleSaveDraft = async () => {
	if (!title) {
		message.error('Title is required');
		return;
	}
	if (!validateTags(tags)) {
		message.error('Please fix the tags field.');
		return;
	}
	setDraftSaving(true);
	try {
		const payload = {
			title,
			tags,
			status: 'draft',
		};
		const res = await sessionApi.saveDraft(payload);
		message.success('Draft saved!');
		setLastSaved(new Date());
		if (onSuccess) onSuccess(res.session);
		if (onClose) onClose();
	} catch (err) {
		message.error('Failed to save draft');
	} finally {
		setDraftSaving(false);
	}
};

	const validateTags = (value) => {
		if (value && !/^\s*[\w\s]+(\s*,\s*[\w\s]+)*\s*$/.test(value)) {
			setTagsError('Tags must be comma-separated words (letters, numbers, spaces only).');
			return false;
		}
		setTagsError('');
		return true;
	};

	const handleTagsChange = (e) => {
		setTags(e.target.value);
		validateTags(e.target.value);
	};

	const parseTags = (tagsStr) =>
		tagsStr.split(',').map(t => t.trim()).filter(Boolean);

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!title) {
			message.error('Title is required');
			return;
		}
		if (!validateTags(tags)) {
			message.error('Please fix the tags field.');
			return;
		}
		setSaving(true);
		try {
			const payload = {
				title,
				tags: tags, // send as string to match backend schema
				status: 'published',
			};
			const res = await sessionApi.createSession(payload);
			message.success('Session created!');
			if (onSuccess) onSuccess(res.session);
			if (onClose) onClose();
		} catch (err) {
			console.error('Failed to create session', err);
			message.error('Failed to create session');
		} finally {
			setSaving(false);
		}
	};

	return (
			<Card heading="Add New Session" className="p-4 w-11/12 md:w-1/2">
				<form onSubmit={handleSubmit} className="flex flex-col gap-2">
					<Label className="font-semibold">Session Title</Label>
					<Input
						className="mb-2 w-full"
						value={title}
						onChange={e => setTitle(e.target.value)}
						placeholder="Session Title"
					/>
					<Label className="font-semibold">Session Tags</Label>
					<Input
						className="mb-2 w-full"
						value={tags}
						onChange={handleTagsChange}
						placeholder="tag1, tag2, tag3"
					/>
					{tagsError && <span className="text-red-500 text-xs mb-2">{tagsError}</span>}
					<div className="flex flex-row justify-between items-center mt-2 gap-2 flex-wrap">
						<Button
							className="border border-gray-400 hover:text-white hover:bg-black py-0.5 px-2 text-sm"
							type="button"
							onClick={onClose}
						>
							Cancel
						</Button>
						<Button
							className="bg-blue-600 text-white px-4 py-2 w-full md:w-auto hover:bg-blue-700"
							type="button"
							onClick={handleSaveDraft}
							disabled={draftSaving || !!tagsError}
						>
							{draftSaving ? 'Saving...' : 'Save as Draft'}
						</Button>
						<Button
							className="bg-black text-white px-4 py-2 w-full md:w-auto hover:bg-purple-600"
							type="submit"
							disabled={saving || !!tagsError}
						>
							{saving ? 'Saving...' : 'Add Session'}
						</Button>
					</div>
					<div className="text-xs text-gray-500 mt-1">
						Auto-save triggers after every 5 seconds when you stop typing
						{lastSaved && <span className="ml-2 text-green-600">(Last saved: {lastSaved.toLocaleTimeString()})</span>}
					</div>
				</form>
			</Card>
	);
}

export default AddSessionForm;

import React, { useState, useEffect, useRef } from 'react';
import Input from '../input';
import Label from '../Label';
import Card from '../Card';
import Button from '../Button';
import { sessionApi } from '../../lib/api';
import { message } from 'antd';

function EditSessionCard({ onClose, session = {}, onSaved }) {
  const [title, setTitle] = useState(session?.title || '');
  const [tags, setTags] = useState(
    Array.isArray(session?.tags)
      ? session.tags.map(t => t.replace(/^#/, '')).join(', ')
      : typeof session?.tags === 'string'
        ? session.tags.replace(/#/g, '')
        : ''
  );
  const [tagsError, setTagsError] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const timer = useRef(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    setTitle(session?.title || '');
    setTags(
      Array.isArray(session?.tags)
        ? session.tags.map(t => t.replace(/^#/, '')).join(', ')
        : typeof session?.tags === 'string'
          ? session.tags.replace(/#/g, '')
          : ''
    );
    setTagsError('');
  }, [session]);

  useEffect(() => {
    // Validate tags on change
    if (tags && !/^\s*[\w\s]+(\s*,\s*[\w\s]+)*\s*$/.test(tags)) {
      setTagsError('Tags must be comma-separated words (letters, numbers, spaces only).');
    } else {
      setTagsError('');
    }
    if (!title && !tags) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      handleAutoSave();
    }, 5000);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line
  }, [title, tags]);

  const parseTags = (tagsStr) =>
    tagsStr.split(',').map(t => t.trim()).filter(Boolean);

  const handleAutoSave = async () => {
    if (tagsError) return; // Don't autosave if tags are invalid
    setSaving(true);
    try {
      const payload = {
        id: session?._id, // may be undefined -> server should create new draft
        title,
        tags: parseTags(tags),
      };
      const res = await sessionApi.saveDraft(payload);
      setLastSaved(new Date());

      // if server returned a created/updated session, notify parent
      if (res?.session && onSaved) {
        onSaved(res.session);
      }

      // avoid spamming toast every autosave; comment out if you want messages
      // message.success('Auto-saved as draft');
    } catch (err) {
      console.error('Auto-save failed', err);
      message.error('Auto-save failed');
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  const handleSave = async () => {
    if (tagsError) {
      message.error('Please fix the tags field before saving.');
      return;
    }
    setSaving(true);
    try {
      await sessionApi.updateSession(session._id, {
        title,
        tags: parseTags(tags),
        status: 'published',
      });
      message.success('Session updated!');
      setLastSaved(new Date());
      onClose();
    } catch (err) {
      console.error('Failed to update session', err);
      message.error('Failed to update session');
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  return (
    <Card heading={"Edit Session"} className="absolute m-auto top-20 left-0 right-0 p-4 w-11/12 md:w-1/2">
      <div className="flex flex-row justify-between items-center mb-2">
        <Label className="font-semibold">Session Title</Label>
        <Button className="bg-red-500 text-white border border-red-500 hover:bg-red-600 hover:border-red-600 py-0.5 px-2 text-sm" onClick={onClose}>Close</Button>
      </div>
      <div className="flex flex-col">
        <Input className="mb-2 w-full" value={title} onChange={e => setTitle(e.target.value)} placeholder="Session Title" />
        <Label className="font-semibold">Session Tags</Label>
        <Input className="mb-2 w-full" value={tags} onChange={e => setTags(e.target.value)} placeholder="tag1, tag2, tag3" />
        {tagsError && <span className="text-red-500 text-xs mb-2">{tagsError}</span>}
      </div>
      <div className="flex flex-row justify-between items-center mt-2 gap-2 flex-wrap">
        <p className="text-sm text-gray-500 flex-1">
          Auto save triggers after every 5 seconds when you stop typing
          {lastSaved && <span className="ml-2 text-green-600">(Last saved: {lastSaved.toLocaleTimeString()})</span>}
        </p>
        <Button className="bg-purple-600 text-white px-4 py-2 mt-4 w-full md:w-auto hover:bg-purple-700" onClick={handleSave} disabled={saving || !!tagsError}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </Card>
  );
}

export default EditSessionCard;

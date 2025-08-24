import Button from "../Button";
import Card from "../Card";

function WellnessCard({ session, actions }) {
    // session: {_id, name, status, title, tags, updatedAt, ...}
    function StatusBadge({ status }) {
        const isPublished = status?.toLowerCase() === 'published';
        return (
            <span
                className={
                    `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ` +
                    (isPublished ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')
                }
                aria-label={`Status: ${status}`}
            >
                <span className={`h-1.5 w-1.5 rounded-full ${isPublished ? 'bg-green-600' : 'bg-amber-600'}`} />
                {isPublished ? 'Published' : 'Draft'}
            </span>
        );
    }

    return (
        <Card>
            <div className="flex flex-col gap-4">
                <div className="flex flex-row justify-between items-center text-zinc-800 text-md font-medium">
                    <span>{session?.name || 'No Name'}</span>
                    <span className="flex justify-end">
                        <StatusBadge status={session?.status} />
                    </span>
                </div>
                <div className="text-xs text-zinc-500 font-normal">
                    {session?.updatedAt ? new Date(session.updatedAt).toLocaleString() : ''}
                </div>
                <div className="flex flex-col gap-2">
                    <p className="text-left text-zinc-900 font-medium text-lg">{session?.title}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {(Array.isArray(session?.tags) ? session.tags : (typeof session?.tags === 'string' ? session.tags.split(',') : [])).map((t, i) => (
                            <span key={i} className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">#{t.trim()}</span>
                        ))}
                    </div>
                    {/* Show JSON file link for drafts (actions present) */}
                    {actions && session?.json_file_url && (
                        <div className="mt-2">
                            <a
                                href={session.json_file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block text-blue-600 hover:underline text-xs bg-blue-50 px-2 py-1 rounded"
                            >
                                View JSON File
                            </a>
                        </div>
                    )}
                </div>

                {/* Action buttons for drafts only */}
                {actions && (
                    <div className="grid grid-cols-3 gap-2 border-t border-b py-2 mt-2">
                        <Button onClick={actions.onEdit} className="bg-transparent px-2 py-0.5 border border-black hover:bg-black hover:text-white">Edit</Button>
                        <Button onClick={actions.onDelete} className="bg-transparent px-2 py-0.5 border border-black hover:bg-black hover:text-white">Delete</Button>
                        <Button onClick={actions.onPublish} className="bg-transparent px-2 py-0.5 border border-black hover:bg-black hover:text-white">Publish</Button>
                    </div>
                )}
            </div>
        </Card>
    );
}

export default WellnessCard;

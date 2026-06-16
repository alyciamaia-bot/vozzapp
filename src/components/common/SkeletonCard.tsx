import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden animate-pulse">
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
        <div className="flex-1">
          <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded-full w-28 mb-2" />
          <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full w-20" />
        </div>
        <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800" />
      </div>

      {/* Title */}
      <div className="px-4 pb-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-3/4 mb-2" />
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full w-full mb-1" />
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full w-5/6" />
      </div>

      {/* Player */}
      <div className="px-4 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700" />
          <div className="flex-1 h-8 bg-gray-100 dark:bg-gray-800 rounded-full" />
          <div className="w-8 h-3 bg-gray-100 dark:bg-gray-800 rounded-full" />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 px-4 pb-4 border-t border-gray-50 dark:border-gray-800 pt-3">
        <div className="h-8 w-16 bg-gray-100 dark:bg-gray-800 rounded-xl" />
        <div className="h-8 w-16 bg-gray-100 dark:bg-gray-800 rounded-xl" />
        <div className="h-8 w-8 bg-gray-100 dark:bg-gray-800 rounded-xl ml-auto" />
      </div>
    </div>
  );
};

export const SkeletonFeed: React.FC = () => {
  return (
    <div className="p-3 space-y-3">
      {[1, 2, 3].map((i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};

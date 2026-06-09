import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="animate-pulse rounded-2xl bg-white p-5 border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800">
      <div className="h-48 w-full rounded-xl bg-slate-200 dark:bg-slate-800"></div>
      <div className="mt-4 h-6 w-3/4 rounded bg-slate-200 dark:bg-slate-800"></div>
      <div className="mt-2 h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800"></div>
      <div className="mt-4 flex justify-between items-center">
        <div className="h-4 w-1/4 rounded bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-8 w-1/3 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
      </div>
    </div>
  );
};

export const TableRowSkeleton = () => {
  return (
    <tr className="animate-pulse border-b border-slate-100 dark:border-slate-800">
      <td className="p-4"><div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800"></div></td>
      <td className="p-4"><div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800"></div></td>
      <td className="p-4"><div className="h-4 w-16 rounded bg-slate-200 dark:bg-slate-800"></div></td>
      <td className="p-4"><div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800"></div></td>
      <td className="p-4 text-right"><div className="ml-auto h-8 w-16 rounded-lg bg-slate-200 dark:bg-slate-800"></div></td>
    </tr>
  );
};

export const ProfileSkeleton = () => {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
        <div className="h-32 w-32 rounded-full bg-slate-200 dark:bg-slate-800"></div>
        <div className="space-y-2 text-center md:text-left">
          <div className="h-8 w-48 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800"></div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-12 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-12 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-12 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-12 w-full rounded bg-slate-200 dark:bg-slate-800"></div>
      </div>
    </div>
  );
};

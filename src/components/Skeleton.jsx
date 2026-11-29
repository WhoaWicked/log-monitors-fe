function Skeleton({ className = '' }) {
  return (
    <span
      className={`block h-4 animate-pulse rounded bg-zinc-200/80 motion-reduce:animate-none dark:bg-zinc-800 ${className}`}
    />
  );
}

export default Skeleton;

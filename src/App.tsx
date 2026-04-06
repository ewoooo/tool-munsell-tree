import MunsellScene from "@/components/canvas/MunsellScene";

export default function App() {
  return (
    <div className="flex h-full">
      <div className="flex-1">
        <MunsellScene />
      </div>
      <div className="w-[300px] border-l border-white/10 bg-[#0d0d0d] p-4">
        {/* SidePanel will go here */}
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';
import { BookOpen, Users, ArrowRight, Layers, Star } from 'lucide-react';

const ClassroomCard = ({ classroom, onClick, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -5 }}
      onClick={onClick}
      className="glass-panel overflow-hidden group cursor-pointer border border-white/5 hover:border-primary/30 transition-all duration-300"
    >
      {/* Cover Image Placeholder or Actual */}
      <div className="h-40 w-full overflow-hidden relative">
        {classroom.coverImage ? (
          <img 
            src={classroom.coverImage} 
            alt={classroom.title} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
            <BookOpen size={48} className="text-primary/40" />
          </div>
        )}
        <div className="absolute top-4 left-4">
          <span className="bg-black/60 backdrop-blur-md text-white text-[10px] uppercase tracking-wider px-2 py-1 rounded-md font-bold">
            {classroom.department}
          </span>
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <span className="text-xs text-primary font-medium">{classroom.domain}</span>
          <div className="flex items-center gap-3">
            {classroom.averageRating > 0 && (
              <div className="flex items-center gap-1 text-yellow-400 text-[10px] font-bold">
                <Star size={12} className="fill-yellow-400" />
                <span>{classroom.averageRating.toFixed(1)}</span>
              </div>
            )}
            <div className="flex items-center gap-1 text-text-muted text-[10px]">
              <Users size={12} />
              <span>{classroom.enrolledCount || 0}</span>
            </div>
          </div>
        </div>

        <h3 className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-1 mb-2">
          {classroom.title}
        </h3>
        
        <p className="text-text-muted text-sm line-clamp-2 mb-4 h-10">
          {classroom.description}
        </p>

        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
              {classroom.createdBy.charAt(0)}
            </div>
            <span className="text-xs text-text-muted">By {classroom.createdBy}</span>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-1 text-text-muted text-[10px]">
                <Layers size={12} />
                <span>{classroom.materialCount || 0} Mats</span>
              </div>
            <ArrowRight size={16} className="text-primary group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ClassroomCard;

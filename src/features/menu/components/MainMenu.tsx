import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PageContainer, AnimatedPage } from "@/shared/components/layout";
import { GlitchText } from "@/shared/components/decorative";
import {
  Users,
  Swords,
  BookOpen,
  Clock,
  Heart,
  Settings,
} from "lucide-react";

interface MenuCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  to: string;
  comingSoon?: boolean;
}

function MenuCard({ title, subtitle, icon, to, comingSoon = false }: MenuCardProps) {
  const navigate = useNavigate();

  return (
    <motion.button
      whileHover={comingSoon ? {} : { y: -4 }}
      whileTap={comingSoon ? {} : { scale: 0.98 }}
      onClick={() => !comingSoon && navigate({ to })}
      disabled={comingSoon}
      className="relative w-full border-2 border-border bg-card p-6 text-left shadow-hard-sm transition-colors duration-200 hover:border-accent hover:shadow-hard disabled:opacity-50 disabled:hover:border-border disabled:hover:shadow-hard-sm"
    >
      <div className="flex items-start gap-4">
        <div className="shrink-0 text-accent">{icon}</div>
        <div>
          <h3 className="font-tech text-lg uppercase tracking-widest text-card-foreground">
            {title}
          </h3>
          <p className="mt-1 font-sc text-sm text-muted-foreground">
            {subtitle}
          </p>
        </div>
      </div>
      {comingSoon && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/60">
          <span className="font-tech text-xs uppercase tracking-widest text-muted-foreground border border-dashed border-border px-3 py-1">
            COMING SOON
          </span>
        </div>
      )}
    </motion.button>
  );
}

const cardContainerVariants = {
  animate: {
    transition: { staggerChildren: 0.06 },
  },
};

const cardItemVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function MainMenu() {
  return (
    <AnimatedPage>
      <PageContainer>
        <div className="mb-8 text-center">
          <GlitchText
            text="MAIN MENU"
            as="h1"
            className="text-3xl font-tech tracking-widest"
          />
          <p className="mt-2 font-tech text-xs text-muted-foreground tracking-widest">
            主 菜 单 // SELECT OPERATION
          </p>
        </div>

        <motion.div
          className="grid gap-4 md:grid-cols-2"
          variants={cardContainerVariants}
          initial="initial"
          animate="animate"
        >
          <motion.div variants={cardItemVariants}>
            <MenuCard
              title="PROFILE"
              subtitle="角色档案管理 — 查看、创建和切换角色"
              icon={<Users className="h-6 w-6" />}
              to="/profile"
            />
          </motion.div>
          <motion.div variants={cardItemVariants}>
            <MenuCard
              title="CHARACTER"
              subtitle="角色信息 — 实时游戏数据与编辑"
              icon={<Swords className="h-6 w-6" />}
              to="/character"
            />
          </motion.div>
          <motion.div variants={cardItemVariants}>
            <MenuCard
              title="BACKGROUND"
              subtitle="背景知识 — 区域与地区档案"
              icon={<BookOpen className="h-6 w-6" />}
              to="/background"
              comingSoon
            />
          </motion.div>
          <motion.div variants={cardItemVariants}>
            <MenuCard
              title="TIMELINE"
              subtitle="跑团历史 — 交互式时间线"
              icon={<Clock className="h-6 w-6" />}
              to="/timeline"
              comingSoon
            />
          </motion.div>
          <motion.div variants={cardItemVariants}>
            <MenuCard
              title="CREDITS"
              subtitle="制作人员 — 开发团队信息"
              icon={<Heart className="h-6 w-6" />}
              to="/credits"
              comingSoon
            />
          </motion.div>
          <motion.div variants={cardItemVariants}>
            <MenuCard
              title="SETTINGS"
              subtitle="设置 — 应用配置与偏好"
              icon={<Settings className="h-6 w-6" />}
              to="/"
              comingSoon
            />
          </motion.div>
        </motion.div>
      </PageContainer>
    </AnimatedPage>
  );
}

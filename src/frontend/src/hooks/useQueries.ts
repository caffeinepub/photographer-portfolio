import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ExternalBlob } from "../backend";
import type { About, Message, Photo } from "../backend.d";
import { useActor } from "./useActor";

// ── Queries ───────────────────────────────────────────────

export function useListPhotos() {
  const { actor, isFetching } = useActor();
  return useQuery<Photo[]>({
    queryKey: ["photos"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPhotos();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetFeatured() {
  const { actor, isFetching } = useActor();
  return useQuery<Photo[]>({
    queryKey: ["featured"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFeatured();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListCategories() {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAbout() {
  const { actor, isFetching } = useActor();
  return useQuery<About>({
    queryKey: ["about"],
    queryFn: async () => {
      if (!actor) {
        return {
          photographerName: "Alex Morgan",
          bio: "I am a passionate photographer capturing the beauty in everyday moments. With over 10 years of experience, I specialize in landscapes, portraits, and street photography.",
        };
      }
      return actor.getAbout();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListMessages() {
  const { actor, isFetching } = useActor();
  return useQuery<Message[]>({
    queryKey: ["messages"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMessages();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Mutations ─────────────────────────────────────────────

export function useSubmitMessage() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      name,
      email,
      message,
    }: {
      name: string;
      email: string;
      message: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const id = crypto.randomUUID();
      return actor.submitMessage(id, name, email, message);
    },
  });
}

export function useAddPhoto() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      category,
      blob,
      featured,
    }: {
      title: string;
      description: string;
      category: string;
      blob: ExternalBlob;
      featured: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      const id = crypto.randomUUID();
      return actor.addPhoto(id, title, description, category, blob, featured);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["photos"] });
      qc.invalidateQueries({ queryKey: ["featured"] });
    },
  });
}

export function useDeletePhoto() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deletePhoto(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["photos"] });
      qc.invalidateQueries({ queryKey: ["featured"] });
    },
  });
}

export function useUpdatePhoto() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      title,
      description,
      category,
      featured,
    }: {
      id: string;
      title: string;
      description: string;
      category: string;
      featured: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updatePhoto(id, title, description, category, featured);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["photos"] });
      qc.invalidateQueries({ queryKey: ["featured"] });
    },
  });
}

export function useAddCategory() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (category: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.addCategory(category);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useDeleteCategory() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (category: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteCategory(category);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useUpdateAbout() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bio,
      photographerName,
    }: {
      bio: string;
      photographerName: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateAbout(bio, photographerName);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["about"] });
    },
  });
}

export function useMarkMessageRead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.markMessageRead(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["messages"] });
    },
  });
}

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddCategory,
  useAddPhoto,
  useDeleteCategory,
  useDeletePhoto,
  useGetAbout,
  useListCategories,
  useListMessages,
  useListPhotos,
  useMarkMessageRead,
  useUpdateAbout,
  useUpdatePhoto,
} from "@/hooks/useQueries";
import {
  Check,
  Edit2,
  MailOpen,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { Photo } from "../backend.d";

interface EditingPhoto {
  id: string;
  title: string;
  description: string;
  category: string;
  featured: boolean;
}

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const { data: photos } = useListPhotos();
  const { data: categories } = useListCategories();
  const { data: messages } = useListMessages();
  const { data: about } = useGetAbout();

  const addPhoto = useAddPhoto();
  const deletePhoto = useDeletePhoto();
  const updatePhoto = useUpdatePhoto();
  const addCategory = useAddCategory();
  const deleteCategory = useDeleteCategory();
  const updateAbout = useUpdateAbout();
  const markRead = useMarkMessageRead();

  // Upload form
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadForm, setUploadForm] = useState({
    title: "",
    description: "",
    category: "",
    newCategory: "",
    featured: false,
  });
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Editing state
  const [editingPhoto, setEditingPhoto] = useState<EditingPhoto | null>(null);

  // About form
  const [aboutForm, setAboutForm] = useState({
    photographerName: about?.photographerName || "",
    bio: about?.bio || "",
  });
  const [aboutInitialized, setAboutInitialized] = useState(false);

  if (about && !aboutInitialized) {
    setAboutForm({ photographerName: about.photographerName, bio: about.bio });
    setAboutInitialized(true);
  }

  // Category form
  const [newCategoryInput, setNewCategoryInput] = useState("");

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error("Please select a photo file");
      return;
    }
    const categoryToUse = uploadForm.newCategory || uploadForm.category;
    if (!categoryToUse) {
      toast.error("Please select or enter a category");
      return;
    }

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      let blob = ExternalBlob.fromBytes(uint8Array);
      blob = blob.withUploadProgress((pct) => setUploadProgress(pct));

      await addPhoto.mutateAsync({
        title: uploadForm.title,
        description: uploadForm.description,
        category: categoryToUse,
        blob,
        featured: uploadForm.featured,
      });

      toast.success("Photo uploaded successfully");
      setUploadForm({
        title: "",
        description: "",
        category: "",
        newCategory: "",
        featured: false,
      });
      setSelectedFile(null);
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload photo");
      setUploadProgress(null);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    try {
      await deletePhoto.mutateAsync(id);
      toast.success("Photo deleted");
    } catch {
      toast.error("Failed to delete photo");
    }
  };

  const handleUpdatePhoto = async () => {
    if (!editingPhoto) return;
    try {
      await updatePhoto.mutateAsync(editingPhoto);
      toast.success("Photo updated");
      setEditingPhoto(null);
    } catch {
      toast.error("Failed to update photo");
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryInput.trim()) return;
    try {
      await addCategory.mutateAsync(newCategoryInput.trim());
      toast.success("Category added");
      setNewCategoryInput("");
    } catch {
      toast.error("Failed to add category");
    }
  };

  const handleDeleteCategory = async (cat: string) => {
    try {
      await deleteCategory.mutateAsync(cat);
      toast.success("Category deleted");
    } catch {
      toast.error("Failed to delete category");
    }
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateAbout.mutateAsync(aboutForm);
      toast.success("About section updated");
    } catch {
      toast.error("Failed to update about section");
    }
  };

  const getPhotoUrl = (photo: Photo) => {
    try {
      return photo.blob.getDirectURL();
    } catch {
      return "";
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-background/95 backdrop-blur-md overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl font-semibold text-foreground">
            Admin Panel
          </h1>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary rounded-none transition-all"
            aria-label="Close admin panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <Tabs defaultValue="photos">
          <TabsList className="mb-8 bg-card border border-border/60 rounded-none h-auto p-1 flex flex-wrap gap-1">
            {["photos", "upload", "categories", "messages", "about"].map(
              (tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="rounded-none text-xs tracking-widest uppercase font-medium px-4 py-2 data-[state=active]:bg-gold data-[state=active]:text-background"
                >
                  {tab}
                  {tab === "messages" &&
                    messages &&
                    messages.filter((m) => !m.read).length > 0 && (
                      <span className="ml-1.5 px-1.5 py-0.5 bg-destructive text-destructive-foreground text-[10px] rounded-full">
                        {messages.filter((m) => !m.read).length}
                      </span>
                    )}
                </TabsTrigger>
              ),
            )}
          </TabsList>

          {/* Photos Tab */}
          <TabsContent value="photos">
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold mb-4">
                Manage Photos
              </h2>
              {!photos || photos.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">
                  No photos yet. Upload your first photo in the Upload tab.
                </p>
              ) : (
                photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="flex items-start gap-4 p-4 bg-card border border-border/60"
                  >
                    <img
                      src={getPhotoUrl(photo)}
                      alt={photo.title}
                      className="w-16 h-16 object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      {editingPhoto?.id === photo.id ? (
                        <div className="space-y-3">
                          <Input
                            value={editingPhoto.title}
                            onChange={(e) =>
                              setEditingPhoto(
                                (p) => p && { ...p, title: e.target.value },
                              )
                            }
                            placeholder="Title"
                            className="rounded-none h-9 text-sm bg-background"
                          />
                          <Input
                            value={editingPhoto.description}
                            onChange={(e) =>
                              setEditingPhoto(
                                (p) =>
                                  p && { ...p, description: e.target.value },
                              )
                            }
                            placeholder="Description"
                            className="rounded-none h-9 text-sm bg-background"
                          />
                          <Select
                            value={editingPhoto.category}
                            onValueChange={(val) =>
                              setEditingPhoto(
                                (p) => p && { ...p, category: val },
                              )
                            }
                          >
                            <SelectTrigger className="rounded-none h-9 text-sm bg-background">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {categories?.map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={editingPhoto.featured}
                              onCheckedChange={(v) =>
                                setEditingPhoto(
                                  (p) => p && { ...p, featured: v },
                                )
                              }
                            />
                            <span className="text-sm text-muted-foreground">
                              Featured
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={handleUpdatePhoto}
                              disabled={updatePhoto.isPending}
                              className="rounded-none bg-gold text-background hover:bg-gold/90 text-xs"
                            >
                              <Check className="w-3.5 h-3.5 mr-1" />
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingPhoto(null)}
                              className="rounded-none text-xs"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-display text-sm font-semibold text-foreground truncate">
                              {photo.title}
                            </p>
                            {photo.featured && (
                              <Star className="w-3.5 h-3.5 text-gold fill-gold shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate mb-1">
                            {photo.description || "No description"}
                          </p>
                          <Badge
                            variant="outline"
                            className="text-xs border-border/60 text-muted-foreground"
                          >
                            {photo.category}
                          </Badge>
                        </>
                      )}
                    </div>
                    {editingPhoto?.id !== photo.id && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPhoto({
                              id: photo.id,
                              title: photo.title,
                              description: photo.description,
                              category: photo.category,
                              featured: photo.featured,
                            })
                          }
                          className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                          aria-label="Edit photo"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(photo.id)}
                          className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                          aria-label="Delete photo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Upload Tab */}
          <TabsContent value="upload">
            <h2 className="font-display text-xl font-semibold mb-6">
              Upload New Photo
            </h2>
            <form onSubmit={handleUpload} className="space-y-5 max-w-lg">
              <div className="space-y-1.5">
                <Label className="text-xs tracking-widest uppercase text-muted-foreground">
                  Photo File *
                </Label>
                <button
                  type="button"
                  className="w-full border border-dashed border-border/60 hover:border-gold/40 transition-colors p-8 text-center cursor-pointer bg-transparent"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {selectedFile ? (
                    <div>
                      <p className="text-sm text-foreground font-medium">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Click to select a photo
                      </p>
                      <p className="text-xs text-muted-foreground/50 mt-1">
                        JPG, PNG, WEBP supported
                      </p>
                    </>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs tracking-widest uppercase text-muted-foreground">
                  Title *
                </Label>
                <Input
                  required
                  value={uploadForm.title}
                  onChange={(e) =>
                    setUploadForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="Mountain Dawn"
                  className="rounded-none bg-card"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs tracking-widest uppercase text-muted-foreground">
                  Description
                </Label>
                <Textarea
                  value={uploadForm.description}
                  onChange={(e) =>
                    setUploadForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe the photo..."
                  rows={3}
                  className="rounded-none bg-card resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs tracking-widest uppercase text-muted-foreground">
                  Category *
                </Label>
                <div className="flex gap-2">
                  <Select
                    value={uploadForm.category}
                    onValueChange={(val) =>
                      setUploadForm((p) => ({
                        ...p,
                        category: val,
                        newCategory: "",
                      }))
                    }
                  >
                    <SelectTrigger className="rounded-none bg-card flex-1">
                      <SelectValue placeholder="Select existing..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-muted-foreground text-xs self-center px-1">
                    or
                  </span>
                  <Input
                    placeholder="New category"
                    value={uploadForm.newCategory}
                    onChange={(e) =>
                      setUploadForm((p) => ({
                        ...p,
                        newCategory: e.target.value,
                        category: "",
                      }))
                    }
                    className="rounded-none bg-card flex-1"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  checked={uploadForm.featured}
                  onCheckedChange={(v) =>
                    setUploadForm((p) => ({ ...p, featured: v }))
                  }
                />
                <Label className="text-sm text-muted-foreground cursor-pointer">
                  Mark as Featured
                </Label>
              </div>

              {uploadProgress !== null && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Uploading...</span>
                    <span>{Math.round(uploadProgress)}%</span>
                  </div>
                  <div className="h-1 bg-secondary">
                    <div
                      className="h-full bg-gold transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={addPhoto.isPending}
                className="rounded-none bg-gold text-background hover:bg-gold/90 w-full tracking-widest uppercase text-xs h-11 gap-2"
              >
                {addPhoto.isPending ? (
                  <>
                    <span className="w-4 h-4 border-2 border-background/40 border-t-background rounded-full animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload Photo
                  </>
                )}
              </Button>
            </form>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <h2 className="font-display text-xl font-semibold mb-6">
              Manage Categories
            </h2>
            <form
              onSubmit={handleAddCategory}
              className="flex gap-2 mb-6 max-w-sm"
            >
              <Input
                value={newCategoryInput}
                onChange={(e) => setNewCategoryInput(e.target.value)}
                placeholder="New category name..."
                className="rounded-none bg-card flex-1"
              />
              <Button
                type="submit"
                disabled={addCategory.isPending}
                className="rounded-none bg-gold text-background hover:bg-gold/90 gap-1.5 text-xs"
              >
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </form>

            <div className="space-y-2">
              {!categories || categories.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No categories yet.
                </p>
              ) : (
                categories.map((cat) => (
                  <div
                    key={cat}
                    className="flex items-center justify-between p-3 bg-card border border-border/60"
                  >
                    <span className="text-sm text-foreground">{cat}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat)}
                      className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                      aria-label={`Delete ${cat}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <h2 className="font-display text-xl font-semibold mb-6">
              Contact Messages
            </h2>
            {!messages || messages.length === 0 ? (
              <p className="text-muted-foreground text-sm py-8 text-center">
                No messages yet.
              </p>
            ) : (
              <div className="space-y-3">
                {[...messages]
                  .sort((a, b) => {
                    if (a.read === b.read)
                      return Number(b.submittedAt - a.submittedAt);
                    return a.read ? 1 : -1;
                  })
                  .map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-4 border transition-all ${
                        msg.read
                          ? "bg-card border-border/40 opacity-60"
                          : "bg-card border-gold/30"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-sm text-foreground">
                              {msg.name}
                            </p>
                            {!msg.read && (
                              <span className="text-[10px] tracking-widest uppercase text-gold font-medium">
                                New
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">
                            {msg.email}
                          </p>
                          <p className="text-sm text-foreground/80 leading-relaxed">
                            {msg.message}
                          </p>
                        </div>
                        {!msg.read && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await markRead.mutateAsync(msg.id);
                                toast.success("Marked as read");
                              } catch {
                                toast.error("Failed to mark as read");
                              }
                            }}
                            className="p-2 text-muted-foreground hover:text-gold hover:bg-gold/10 transition-all shrink-0"
                            aria-label="Mark as read"
                          >
                            <MailOpen className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about">
            <h2 className="font-display text-xl font-semibold mb-6">
              Edit About Section
            </h2>
            <form onSubmit={handleSaveAbout} className="space-y-5 max-w-lg">
              <div className="space-y-1.5">
                <Label className="text-xs tracking-widest uppercase text-muted-foreground">
                  Photographer Name
                </Label>
                <Input
                  value={aboutForm.photographerName}
                  onChange={(e) =>
                    setAboutForm((p) => ({
                      ...p,
                      photographerName: e.target.value,
                    }))
                  }
                  placeholder="Aleema Bashir"
                  className="rounded-none bg-card"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs tracking-widest uppercase text-muted-foreground">
                  Bio
                </Label>
                <Textarea
                  value={aboutForm.bio}
                  onChange={(e) =>
                    setAboutForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  placeholder="Write your bio..."
                  rows={6}
                  className="rounded-none bg-card resize-none"
                />
              </div>

              <Button
                type="submit"
                disabled={updateAbout.isPending}
                className="rounded-none bg-gold text-background hover:bg-gold/90 tracking-widest uppercase text-xs h-11 gap-2"
              >
                {updateAbout.isPending ? (
                  <>
                    <span className="w-4 h-4 border-2 border-background/40 border-t-background rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  );
}

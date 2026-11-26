import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2 } from "lucide-react";

interface IdeaInputFormProps {
  onSubmit: (data: FormData) => void;
  isLoading?: boolean;
}

interface FormData {
  projectName: string;
  description: string;
  language: string;

}

const IdeaInputForm = ({ onSubmit, isLoading }: IdeaInputFormProps) => {
  const [formData, setFormData] = useState<FormData>({
    projectName: "",
    description: "",
    language: "English",

  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="projectName" className="text-sm font-medium">
          Project Name
        </Label>
        <Input
          id="projectName"
          placeholder="My Awesome Explainer"
          value={formData.projectName}
          onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
          className="bg-secondary/50 border-border/50 focus:border-primary/50 focus:ring-primary/20"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-sm font-medium">
          Describe Your Idea
        </Label>
        <Textarea
          id="description"
          placeholder="Describe your product, target audience, and key features you want to highlight..."
          rows={4}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="bg-secondary/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 resize-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Language</Label>
          <Select
            value={formData.language}
            onValueChange={(value) => setFormData({ ...formData, language: value })}
          >
            <SelectTrigger className="bg-secondary/50 border-border/50 focus:border-primary/50">
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Spanish">Spanish</SelectItem>
              <SelectItem value="French">French</SelectItem>
              <SelectItem value="German">German</SelectItem>
              <SelectItem value="Hindi">Hindi</SelectItem>
              <SelectItem value="Chinese">Chinese</SelectItem>
              <SelectItem value="Japanese">Japanese</SelectItem>
            </SelectContent>
          </Select>
        </div>


      </div>

      <Button
        type="submit"
        variant="hero"
        size="lg"
        className="w-full"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Generating Vision...
          </>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            Generate Vision
          </>
        )}
      </Button>
    </form>
  );
};

export default IdeaInputForm;

import { ExternalLink, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SecondHandLinksProps {
  itemName: string;
}

export function SecondHandLinks({ itemName }: SecondHandLinksProps) {
  const encodedName = encodeURIComponent(itemName);
  
  const ebayUrl = `https://www.ebay.com/sch/i.html?_nkw=${encodedName}`;
  const fbMarketplaceUrl = `https://www.facebook.com/marketplace/search/?query=${encodedName}`;

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        asChild
        className="gap-2"
        data-testid="link-ebay-search"
      >
        <a href={ebayUrl} target="_blank" rel="noopener noreferrer">
          <Search className="h-3 w-3" />
          eBay
          <ExternalLink className="h-3 w-3" />
        </a>
      </Button>
      <Button
        variant="outline"
        size="sm"
        asChild
        className="gap-2"
        data-testid="link-marketplace-search"
      >
        <a href={fbMarketplaceUrl} target="_blank" rel="noopener noreferrer">
          <Search className="h-3 w-3" />
          Marketplace
          <ExternalLink className="h-3 w-3" />
        </a>
      </Button>
    </div>
  );
}

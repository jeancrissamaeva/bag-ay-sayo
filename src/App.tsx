import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroCarousel } from './components/HeroCarousel';
import { CollectionSection } from './components/CollectionSection';
import { OurStorySection } from './components/OurStorySection';
import { CraftSection } from './components/CraftSection';
import { LocationsSection } from './components/LocationsSection';
import { ContactFooter } from './components/ContactFooter';
import { SectionDivider } from './components/SectionDivider';
import { ProductModal } from './components/ProductModal';
import { SearchOverlay } from './components/SearchOverlay';
import { BagDrawer, BagItem } from './components/BagDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AccountModal } from './components/AccountModal';
import { BagProduct, CHARM_CHOICES, PRODUCTS } from './data/catalog';
import { getCurrentUser, UserAccount } from './data/account';

export default function App() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<BagProduct | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    getCurrentUser()
  );
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [freeCharmChoice, setFreeCharmChoice] = useState<string>(CHARM_CHOICES[1]);

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = (
    product: BagProduct,
    monogram?: string,
    variant?: string
  ) => {
    const key = `${product.id}::${variant || ''}::${monogram || ''}`;
    setBagItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { key, product, quantity: 1, monogram, variant }];
    });
    setBagOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleInspectFromHero = (productId: string) => {
    const found = PRODUCTS.find((p) => p.id === productId);
    if (found) setSelectedProduct(found);
  };

  return (
    <div id="top" className="min-h-screen bg-[#F9EEE0] text-[#13294B]">
      <Navbar
        bagCount={totalBagCount}
        accountName={currentUser?.name ?? null}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onResetHome={() => setHeroIndex(0)}
      />
      <main>
        <HeroCarousel
          activeIndex={heroIndex}
          onChangeIndex={setHeroIndex}
          onDiscoverClick={handleInspectFromHero}
        />

        <SectionDivider />

        <CollectionSection
          onSelectProduct={setSelectedProduct}
          onQuickAdd={(product) =>
            handleAddToBag(product, undefined, product.variants?.[0])
          }
        />

        <SectionDivider />

        <OurStorySection />

        <SectionDivider />

        <CraftSection
          onAddCustomTag={(product, monogram, variant) =>
            handleAddToBag(product, monogram, variant)
          }
        />

        <SectionDivider />

        <LocationsSection />
      </main>

      <SectionDivider />

      <ContactFooter />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={setSelectedProduct}
      />
      <BagDrawer
        open={bagOpen}
        items={bagItems}
        currentUserEmail={currentUser?.email ?? null}
        freeCharmChoice={freeCharmChoice}
        onChangeFreeCharm={setFreeCharmChoice}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onQuickAddProduct={(product) =>
          handleAddToBag(product, undefined, product.variants?.[0])
        }
        onProceedToCheckout={() => {
          setBagOpen(false);
          setCheckoutOpen(true);
        }}
      />
      <CheckoutModal
        open={checkoutOpen}
        items={bagItems}
        freeCharmChoice={freeCharmChoice}
        onChangeFreeCharm={setFreeCharmChoice}
        currentUser={currentUser}
        onUserChange={setCurrentUser}
        onOrderCompleted={() => setBagItems([])}
        onClose={() => setCheckoutOpen(false)}
      />
      <AccountModal
        open={accountOpen}
        currentUser={currentUser}
        onUserChange={setCurrentUser}
        onClose={() => setAccountOpen(false)}
      />
    </div>
  );
}

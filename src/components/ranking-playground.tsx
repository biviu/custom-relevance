"use client";

import { COLLECTIONS } from "@/lib/collections";
import { useRanking } from "@/hooks/use-ranking";
import { CollectionSwitcher } from "@/components/collection-switcher";
import { FactorStrip } from "@/components/factor-strip";
import { RankingTable } from "@/components/ranking-table";
import { Container } from "@/components/ui";

export function RankingPlayground() {
  const {
    collectionId,
    setCollectionId,
    noun,
    maxItems,
    maxFactors,
    factors,
    addFactor,
    editFactor,
    removeFactor,
    setWeight,
    addItem,
    removeItem,
    retryCell,
    rows,
  } = useRanking();

  return (
    <main id="main-content">
      <Container className="pt-8 sm:pt-12">
        <h1 className="max-w-[900px] text-[2rem] leading-[1.08] font-normal tracking-[-0.035em] text-balance sm:text-[2.75rem]">
          Rank a list on your own factors
        </h1>
        <p className="mt-3 max-w-[640px] text-base text-muted">
          Add the factors that matter to you and weigh them. Biviu scores every item on every factor, and the list
          reorders as scores come in.
        </p>
        <div className="relative z-40 mt-6">
          <CollectionSwitcher
            collections={COLLECTIONS}
            collectionId={collectionId}
            onCollectionChange={setCollectionId}
          />
        </div>
      </Container>

      <FactorStrip
        factors={factors}
        maxFactors={maxFactors}
        onAddFactor={addFactor}
        onEditFactor={editFactor}
        onSetWeight={setWeight}
        onRemoveFactor={removeFactor}
      />

      <RankingTable
        rows={rows}
        factors={factors}
        noun={noun}
        maxItems={maxItems}
        onAddItem={addItem}
        onRemoveItem={removeItem}
        onRetry={retryCell}
      />
    </main>
  );
}

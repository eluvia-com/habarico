import React from 'react';
import {useNavigate} from 'react-router-dom';
import {RichText, hasRichText} from '@design/molecules/RichText';
import {Box, List, ListItem, ListItemButton, ListItemText, useTheme} from '@mui/material';
import {Section} from '../../../molecules/Section';
import {SectionContent} from '../../../molecules/SectionContent';
import {SectionHeader} from '../../../molecules/SectionHeader';
import {PanelGrid, PanelGridItem} from '../../../organisms/PanelGrid';
import {LayoutSearchResult} from '../../types';
import {SearchLoading} from './SearchLoading';
import {SearchNotFound} from './SearchNotFound';

export type SearchResultsProps = {
  isLoading?: boolean;
  searchResults?: LayoutSearchResult[];
  onClick?: (href: string) => void;
  notFoundTitle?: string;
};

export const SearchResults = ({
  isLoading,
  onClick,
  notFoundTitle,
  searchResults,
}: SearchResultsProps) => {
  const theme = useTheme();

  const showLoading = isLoading;
  const showNotFound = !isLoading && searchResults && searchResults?.length === 0;
  const showResults = !isLoading && !!searchResults && searchResults.length > 0;

  const navigate = useNavigate();

  // --------------------------------------------------------------------------
  // Handlers
  // --------------------------------------------------------------------------

  const handleClick = (url?: string) => {
    if (!url) return;
    navigate(url);
    if (onClick) onClick(url);
  };

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------

  if (!showLoading && !showNotFound && !showResults) return null;

  // Inside `SearchOverlay` the results grow up to the panel's height and scroll within it.
  return (
    <Box
      sx={{
        minHeight: 0,
        overflow: 'auto',
        borderTop: `1px dashed ${theme.palette.divider}`,
        py: 2,
      }}
    >
      {showNotFound && <SearchNotFound title={notFoundTitle} />}
      {showLoading && <SearchLoading />}
      {showResults && (
        <PanelGrid sx={{px: 2}}>
          {searchResults?.map((item, index) => (
            <PanelGridItem xs={12} sm={6} lg={3} key={index}>
              <Section>
                <SectionHeader
                  label={
                    <Box
                      component="span"
                      sx={{display: 'inline-flex', alignItems: 'center', gap: 1}}
                    >
                      {item.meta.icon}
                      {item.meta.label}
                    </Box>
                  }
                />
                <SectionContent>
                  <List disablePadding sx={{display: 'flex', flexDirection: 'column', gap: 1}}>
                    {item.objects.map((object, objectIndex) => (
                      <ListItem disablePadding key={objectIndex}>
                        <ListItemButton
                          onClick={() => handleClick(object.href)}
                          sx={{
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 2,
                          }}
                        >
                          <ListItemText
                            primary={
                              hasRichText(object.title) ? (
                                <RichText text={object.title} />
                              ) : (
                                object.title
                              )
                            }
                            secondaryTypographyProps={{component: 'div'}}
                            secondary={
                              <>
                                {object.description &&
                                  (hasRichText(object.description) ? (
                                    <RichText text={object.description} />
                                  ) : (
                                    object.description
                                  ))}
                                {object.highlights?.map((highlight, highlightIndex) => (
                                  <Box key={highlightIndex} sx={{fontSize: '0.75rem'}}>
                                    <Box
                                      component="span"
                                      sx={{
                                        fontWeight: 600,
                                        mr: 0.5,
                                        display: 'inline-block',
                                        '&::first-letter': {textTransform: 'uppercase'},
                                      }}
                                    >
                                      {highlight.label}:
                                    </Box>
                                    <RichText text={highlight.value} />
                                  </Box>
                                ))}
                              </>
                            }
                          />
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                </SectionContent>
              </Section>
            </PanelGridItem>
          ))}
        </PanelGrid>
      )}
    </Box>
  );
};

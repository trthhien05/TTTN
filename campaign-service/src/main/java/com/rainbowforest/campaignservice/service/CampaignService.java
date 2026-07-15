package com.rainbowforest.campaignservice.service;

import com.rainbowforest.campaignservice.entity.Campaign;
import com.rainbowforest.campaignservice.repository.CampaignRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CampaignService {

    @Autowired
    private CampaignRepository campaignRepository;

    public List<Campaign> getAllCampaigns() {
        return campaignRepository.findAll();
    }

    public Campaign createCampaign(Campaign campaign) {
        return campaignRepository.save(campaign);
    }

    public Campaign updateCampaign(Long id, Campaign details) {
        Campaign campaign = campaignRepository.findById(id).orElseThrow();
        campaign.setName(details.getName());
        campaign.setSlug(details.getSlug());
        campaign.setDescription(details.getDescription());
        campaign.setStartsAt(details.getStartsAt());
        campaign.setEndsAt(details.getEndsAt());
        campaign.setActive(details.isActive());
        return campaignRepository.save(campaign);
    }

    public void deleteCampaign(Long id) {
        campaignRepository.deleteById(id);
    }
}
